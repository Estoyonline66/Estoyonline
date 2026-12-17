import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parse } from "parse5";

// Runs against either the local production build or the deployed domain.
// It deliberately never executes page JavaScript, like a text-only crawler.
const base = (process.argv[2] || "http://localhost:3100").replace(/\/$/, "");
const origin = "https://estoyonline.es";
const routes = ["", "/courses", "/teachers", "/videos", "/price", "/contact", "/freecourse", "/stories"];
const normalize = (value) => value.replace(/\s+/g, " ").trim();

function inspect(html) {
  const result = { anchors: [], title: [], meta: [], links: [], scripts: [], headings: [], images: [], text: [], lang: undefined };
  function text(node) {
    if (node.nodeName === "#text") return node.value;
    if (["script", "style", "head"].includes(node.tagName)) return "";
    return (node.childNodes || []).map(text).join(" ");
  }
  function walk(node) {
    const attrs = Object.fromEntries((node.attrs || []).map(({ name, value }) => [name, value]));
    if (node.tagName === "a") result.anchors.push(attrs.href);
    if (node.tagName === "html") result.lang = attrs.lang;
    if (node.tagName === "title") result.title.push(text(node));
    if (node.tagName === "h1") result.headings.push(normalize(text(node)));
    if (node.tagName === "img") result.images.push(attrs);
    if (node.tagName === "meta") result.meta.push(attrs);
    if (node.tagName === "link") result.links.push(attrs);
    if (node.tagName === "script" && attrs.type === "application/ld+json") {
      result.scripts.push(JSON.parse(node.childNodes.map((child) => child.value || "").join("")));
    }
    if (node.tagName === "body") result.text.push(text(node));
    for (const child of node.childNodes || []) walk(child);
  }
  walk(parse(html));
  result.text = normalize(result.text.join(" "));
  return result;
}

async function request(path, headers = {}) {
  return fetch(`${base}${path}`, { headers, redirect: "manual", signal: AbortSignal.timeout(120000) });
}

for (const locale of ["en", "tr"]) {
  const data = JSON.parse(readFileSync(new URL(`../public/locales/${locale}.json`, import.meta.url), "utf8"));
  for (const route of routes) {
    const path = `/${locale}${route}`;
    const response = await request(path, { "User-Agent": "OAI-SearchBot/1.0" });
    assert.equal(response.status, 200, `${path}: HTTP status`);
    assert.equal(response.headers.get("content-language"), locale, `${path}: Content-Language`);
    const html = await response.text();
    const page = inspect(html);
    assert.equal(page.lang, locale, `${path}: HTML language`);
    assert.equal(page.title.length, 1, `${path}: exactly one title`);
    assert.equal(page.headings.length, 1, `${path}: exactly one H1`);
    assert.ok(page.headings[0], `${path}: non-empty H1`);
    assert.ok(page.images.every((image) => Object.hasOwn(image, "alt")), `${path}: every image has an alt attribute`);
    assert.equal(page.meta.filter((meta) => meta.name === "description").length, 1, `${path}: exactly one description`);
    const robots = page.meta.filter((meta) => meta.name === "robots").map((meta) => meta.content).join(",");
    assert.match(robots, /\bindex\b/, `${path}: indexable`);
    assert.doesNotMatch(robots, /noindex|nofollow|nosnippet/, `${path}: no conflicting restrictions`);
    assert.match(robots, /max-snippet:-1/, `${path}: unrestricted text preview`);
    assert.deepEqual(page.links.filter((link) => link.rel === "canonical").map((link) => link.href), [`${origin}${path}`]);
    for (const language of ["en", "tr", "x-default"]) {
      assert.equal(page.links.find((link) => link.hreflang === language)?.href, `${origin}/${language === "x-default" ? "en" : language}${route}`, `${path}: ${language} alternate`);
    }
    assert.equal(page.scripts.length, 1, `${path}: one JSON-LD graph`);
    const graph = page.scripts[0]["@graph"];
    assert.equal(graph.find((item) => item["@id"] === `${origin}${path}#webpage`)?.inLanguage, locale);
    const includes = (value) => assert.ok(page.text.includes(normalize(value)), `${path}: missing body text: ${value.slice(0, 90)}`);
    for (const label of Object.keys(data.navbar.links)) includes(label);
    assert.ok(page.anchors.includes("/" + locale + "/freecourse"));
    if (locale === "en") assert.ok(page.anchors.includes("/en/free-lesson"));
    if (route) assert.ok(graph.some(item => item["@type"] === "BreadcrumbList"));
    if (!route) {
      const description = page.meta.find((meta) => meta.name === "description").content;
      assert.ok(description.length >= 120 && description.length <= 160, `${path}: concise homepage search description`);
      assert.equal(page.headings[0], normalize(`${data.home.HeroTitle} ${data.home.HeroYellowTitle} ${data.home.HeroTitle2}`), `${path}: preserve visible headline`);
      for (const key of ["HeroTitle", "HeroYellowTitle", "HeroTitle2", "LearnSpanishtitle", "LearnSpanishdescription", "homeAboutDescription", "homeAboutDescription2", "homeSubAboutTitle"]) includes(data.home[key]);
      assert.doesNotMatch(page.text, /Responder|Ocultar|Ver traducci[oó]n/);
      assert.equal((html.match(/<blockquote\b/g) || []).length, data.testimonials.items.length);
      for (const item of data.testimonials.items) {
        includes(item.personName);
        assert.equal(page.text.split(normalize(item.firstComment)).length, 2, path + ": unique comment " + item.personName);
      }
    }
    if (route === "/courses") {
      for (const item of data.courses.accordionData) {
        includes(item.title);
        for (const section of item.content) { includes(section.contentTitle); includes(section.contentDescription); }
      }
      for (const level of data.courses.levels) includes(level.title);
      assert.ok(page.text.includes(data.courses.cardCourses[0].lesson), `${path}: server-rendered schedule`);
    }
    if (route === "/teachers") for (const teacher of data.teachers.teacher) { includes(teacher.name); includes(teacher.about); }
    if (route === "/videos") for (const video of data.videos.videos) { includes(video.title); includes(video.description); }
    if (route === "/price") {
      const offers = graph.find(item => item.mainEntity)?.mainEntity.itemListElement;
      assert.ok(offers?.length);
      for (const offer of offers) {
        assert.ok(Number.isFinite(offer.price));
        includes(new Intl.NumberFormat(locale === "tr" ? "tr-TR" : "en-US").format(offer.price) + " " + (locale === "tr" && offer.priceCurrency === "TRY" ? "TL" : offer.priceCurrency));
      }
      for (const rows of Object.values(data.price.courses)) {
        for (const row of rows) for (const value of [row.course, row.duration, row.price]) if (typeof value === "string" && value) includes(value);
      }
    }
    if (route === "/contact") { includes(data.contact.contactDescription); includes(data.contact.officeAddressDescription); }
    if (!route || route === "/videos") {
      const clips = JSON.parse(readFileSync(new URL("../lib/stories.json", import.meta.url), "utf8"));
      const sections = graph.find(item => item.hasPart).hasPart;
      if (!route) assert.equal(sections[0]["@id"], origin + path + "#student-comments");
      const strip = sections.find(item => item["@id"] === origin + path + "#story-heading");
      assert.equal((html.match(/id="story-heading"/g) || []).length, 1);
      assert.ok(sections.every(section => section.inLanguage === locale));
      assert.deepEqual(strip.mentions.map(item => item["@id"]), clips.map(clip => origin + "/" + locale + "/stories#story-" + clip.id));
      for (const clip of clips) {
        assert.ok(page.anchors.includes("/" + locale + "/stories#story-" + clip.id));
        includes(clip[locale].title);
      }
    }
    if (route === "/videos") {
      assert.doesNotMatch(page.text, /İspanyolca öğrenenlerin hikâyelerini izle|Watch Spanish learning stories/);
    }
    if (route === "/stories") {
      const clips = JSON.parse(readFileSync(new URL("../lib/stories.json", import.meta.url), "utf8"));
      const list = graph.find(item => item.mainEntity).mainEntity.itemListElement;
      assert.equal(list.length, clips.length);
      assert.equal((html.match(/<video\b/g) || []).length, clips.length);
      assert.doesNotMatch(html, /<time\b|Çok dilli bir evden|From a multilingual home/);
      for (const [i, clip] of clips.entries()) {
        const transcript = clip[locale].text;
        assert.equal(page.text.split(normalize(transcript)).length, 2);
        assert.ok(!page.text.includes(normalize(clip[locale === "tr" ? "en" : "tr"].text)));
        assert.ok(!page.text.includes(normalize(clip[locale].summary)));
        const video = list[i].item;
        assert.equal(video["@type"], "VideoObject");
        assert.equal(video.url, origin + path + "#story-" + clip.id);
        assert.equal(video.inLanguage, clip.language);
        assert.equal(video[clip.kind === "speech" ? "transcript" : "text"], transcript);
        assert.equal(video.creator?.name, clip.author ? "@" + clip.author : undefined);
        for (const [attr, url] of [["src", video.contentUrl], ["poster", video.thumbnailUrl]]) {
          const asset = new URL(url);
          assert.equal(asset.origin, origin);
          assert.ok(html.includes(attr + '="' + asset.pathname + '"'));
          if (locale === "en") {
            const media = await request(asset.pathname, { Range: "bytes=0-2047" });
            assert.ok([200, 206].includes(media.status), asset.pathname);
            assert.match(media.headers.get("content-type"), attr === "src" ? /video\/mp4/ : /image\/jpeg/);
            assert.ok((await media.arrayBuffer()).byteLength > 0);
          }
        }
      }
    }
    if (route === "/freecourse") includes(locale === "tr" ? "Ücretsiz İspanyolca mini kursu" : "Free Spanish mini course");
    console.log(`PASS ${path}: language, metadata, links, JSON-LD and HTML content`);
  }
}

const sitemapResponse = await request("/sitemap.xml");
assert.equal(sitemapResponse.status, 200);
const sitemap = await sitemapResponse.text();
assert.equal((sitemap.match(/<loc>/g) || []).length, routes.length * 2 + 1);
assert.ok(sitemap.includes("<loc>" + origin + "/en/free-lesson</loc>"));
for (const locale of ["en", "tr"]) for (const route of routes) assert.ok(sitemap.includes(`<loc>${origin}/${locale}${route}</loc>`));
assert.doesNotMatch(sitemap, /payment|_res|studio|Organizarcourses|lastmod/);
assert.equal((sitemap.match(/hreflang="tr"/g) || []).length, routes.length * 2);
console.log("PASS bilingual sitemap: 16 bilingual URLs plus English trial");

const robotsResponse = await request("/robots.txt");
assert.equal(robotsResponse.status, 200);
const robots = await robotsResponse.text();
assert.match(robots, /User-Agent: \*/i);
assert.match(robots, /Allow: \/\s/);
assert.doesNotMatch(robots, /Disallow: \/(?:en|tr|_next)\b/);
assert.ok(robots.includes(`Sitemap: ${origin}/sitemap.xml`));
const llms = await request("/llms.txt");
assert.equal(llms.status, 200);
assert.match(llms.headers.get("content-type"), /text\/plain.*charset=utf-8/);
const guide = await llms.text();
for (const [, url] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) assert.ok(guide.includes(url));
const trial = await request("/en/free-lesson");
assert.equal(trial.status, 200);
const lesson = inspect(await trial.text());
assert.equal(lesson.headings.length, 1);
assert.ok(lesson.links.some(link => link.rel === "canonical" && link.href === origin + "/en/free-lesson"));
assert.doesNotMatch(lesson.text, /16 October/);
assert.ok(guide.includes("## Türkçe") && guide.includes("## English"));
console.log("PASS robots.txt and bilingual llms.txt");

// These requests never fetch application results or submit a form.
for (const path of ["/en/payment", "/tr/payment", "/tr/Organizarcourses342X", "/en/does-not-exist", "/fr/courses"]) {
  const response = await request(path);
  const page = inspect(await response.text());
  if (path.includes("does-not-exist") || path.startsWith("/fr")) assert.equal(response.status, 404);
  assert.ok(page.meta.some((meta) => meta.name === "robots" && meta.content.includes("noindex")), `${path}: noindex`);
}
for (const language of ["en", "tr"]) {
  const response = await request("/?g=1", { "Accept-Language": language });
  assert.equal(response.status, 302);
  const target = new URL(response.headers.get("location"), base);
  if (language === "tr" || base !== origin) assert.equal(target.pathname, "/" + language);
  else assert.match(target.pathname, /^\/(en|tr)$/);
  assert.equal(target.search, "");
}
console.log("PASS private/invalid routes and locale redirects");

for (const [from, to] of Object.entries({ "/kurslar-1": "/tr/courses", "/online-ispanyolca": "/tr", "/fi%CC%87yatlar-1": "/tr/price", "/fiyatlar-1": "/tr/price" })) {
  const redirect = await request(from);
  assert.equal(redirect.status, 301, from);
  assert.equal(new URL(redirect.headers.get("location"), base).pathname, to);
}
for (const path of ["/tr", "/en", "/tr/stories", "/en/stories", "/tr/videos", "/en/videos"]) {
  const agents = ["Mozilla/5.0", "Googlebot", "bingbot", "OAI-SearchBot", "GPTBot", "ClaudeBot", "Claude-SearchBot", "PerplexityBot"];
  const bodies = [];
  for (const agent of agents) {
    const response = await request(path, { "User-Agent": agent });
    assert.equal(response.status, 200, agent);
    const page = inspect(await response.text());
    assert.equal(page.lang, path.split("/")[1]);
    bodies.push(page.text);
  }
  assert.ok(bodies.every(body => body === bodies[0]), path + ": crawler text differs");
  console.log("PASS", path, "identical text for", agents.join(", "));
}
