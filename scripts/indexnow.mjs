import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const host = "estoyonline.es";
const base = "https://" + host;
const key = readFileSync(new URL("../public/indexnow.txt", import.meta.url), "utf8").trim();
const keyLocation = base + "/indexnow.txt";
const get = async url => {
  const response = await fetch(url, { signal: AbortSignal.timeout(20000), redirect: "error" });
  assert.equal(response.status, 200, url);
  return response.text();
};
assert.equal((await get(keyLocation)).trim(), key);
const xml = await get(base + "/sitemap.xml");
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const paths = process.argv.slice(2);
assert.ok(paths.length, "Specify changed paths or --all for a site-wide change");
const urlList = paths[0] === "--all" ? urls : paths.map(path => base + path);
assert.ok(urlList.length && urlList.every(url => url.startsWith(base + "/") && urls.includes(url)));
const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST", headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ host, key, keyLocation, urlList }), signal: AbortSignal.timeout(30000),
});
console.log("IndexNow", response.status, urlList.length, await response.text());
assert.ok([200, 202].includes(response.status));
