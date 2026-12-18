import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { isIP } from "node:net";
import { BlobNotFoundError, BlobPreconditionFailedError, del, head, put } from "@vercel/blob";

const limit = 3;
const windowMs = 30 * 60 * 1000;

function deny(status: number, retry?: number) {
  const headers = new Headers({ "Cache-Control": "no-store" });
  if (retry) headers.set("Retry-After", String(Math.ceil(retry / 1000)));
  return Response.json({ ok: false }, { status, headers });
}

// All admin routes share one counter, including across Vercel instances.
export async function requireCoursesAdmin(request: Request) {
  const expected = process.env.COURSES_ADMIN_PASSWORD || process.env.NEXT_PUBLIC_COURSES_ADMIN_PASSWORD;
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  const ip = process.env.VERCEL ? request.headers.get("x-vercel-forwarded-for") : "127.0.0.1";
  if (!expected || !token || !ip || !isIP(ip)) return deny(503);
  const supplied = request.headers.get("authorization")?.replace(/^Bearer /, "") || "";
  if (!supplied) return deny(401);
  const key = createHmac("sha256", token).update("portal:" + ip).digest("hex");
  const path = "portal-limits/" + key;
  try {
    for (let attempt = 0; attempt <= limit; attempt++) {
      // Read storage metadata directly. Public blob contents can be cached.
      const current = await head(path).catch(error => {
        if (error instanceof BlobNotFoundError) return null;
        throw error;
      });
      const remaining = current ? current.uploadedAt.getTime() + windowMs - Date.now() : 0;
      // Each failure adds one byte. Random padding makes each revision's ETag unique.
      const padding = 16;
      const failures = current && remaining > 0 ? current.size - padding : 0;
      if (failures >= limit) return deny(429, remaining);

      const valid = Buffer.byteLength(expected) === Buffer.byteLength(supplied) &&
        timingSafeEqual(Buffer.from(expected), Buffer.from(supplied));
      const ifMatch = current?.etag;
      try {
        if (valid) {
          if (current) await del(current.url, { ifMatch });
          return null;
        }
        await put(path, randomBytes(padding + failures + 1), {
          access: "public", ttlDays: 1, addRandomSuffix: false,
          allowOverwrite: !!current, ifMatch,
        });
        return failures + 1 >= limit ? deny(429, windowMs) : deny(401);
      } catch (error) {
        // Another request created or updated this IP's counter. Read it again.
        if (error instanceof BlobPreconditionFailedError ||
            (!current && error instanceof Error && error.message.includes("already exists"))) continue;
        throw error;
      }
    }
  } catch (error) {
    console.error("Portal rate limit storage unavailable", error instanceof Error ? error.constructor.name : "Unknown");
  }
  return deny(503);
}
