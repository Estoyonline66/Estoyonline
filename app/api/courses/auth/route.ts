import { NextResponse } from "next/server";
import { requireCoursesAdmin } from "@/lib/courses-admin-auth";

export async function POST(request: Request) {
  const denied = await requireCoursesAdmin(request);
  if (denied) return denied;
  return NextResponse.json({ ok: true }, {
    headers: { "Cache-Control": "no-store" },
  });
}
