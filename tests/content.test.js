// Content (banners, sections, recipes) + media library tests. Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { validateContent, mergeContent, liveBanners, liveRecipes, recipeHref, youtubeId, DEFAULT_BANNER, builtInRecipes } from "../lib/content.js";
import { makeToken } from "../lib/admin-auth.js";

const SLUGS = ["chilli-powder", "turmeric-powder", "coriander-powder", "garam-masala", "chicken-masala", "ginger-garlic-paste"];
const fn = (f) => import(`../functions/${f}`);
const memKV = () => { const m = new Map(); return { m, get: async (k) => m.get(k) ?? null, put: async (k, v) => m.set(k, v) }; };
function memR2() {
  const m = new Map();
  const mk = (key, o, range) => {
    let bytes = o.bytes, r;
    if (range) {
      const start = "suffix" in range ? o.bytes.length - range.suffix : range.offset;
      const len = range.length ?? o.bytes.length - start;
      bytes = o.bytes.slice(start, start + len); r = { offset: start, length: len };
    }
    return { key, size: o.bytes.length, uploaded: o.uploaded, httpEtag: '"e1"', httpMetadata: o.http, customMetadata: o.custom, range: r,
      body: new Blob([bytes]).stream(), writeHttpMetadata: (h) => o.http?.contentType && h.set("content-type", o.http.contentType) };
  };
  return {
    m,
    put: async (key, body, opt) => { const bytes = new Uint8Array(body instanceof ArrayBuffer ? body : await new Response(body).arrayBuffer()); m.set(key, { bytes, http: opt.httpMetadata, custom: opt.customMetadata, uploaded: new Date().toISOString() }); return { size: bytes.length }; },
    get: async (key, opt = {}) => (m.has(key) ? mk(key, m.get(key), opt.range) : null),
    head: async (key) => (m.has(key) ? mk(key, m.get(key)) : null),
    delete: async (key) => m.delete(key),
    list: async ({ prefix }) => ({ truncated: false, objects: [...m].filter(([k]) => k.startsWith(prefix)).map(([k, o]) => mk(k, o)) }),
  };
}
const goodRecipe = { slug: "egg-curry", title: "Egg Curry", te: "గుడ్డు కూర", time: "30 min", serves: "3", level: "Easy", color: "#C2410C", image: "/media/uploads/2026-12/abc-egg.jpg", video: { type: "youtube", src: "https://youtu.be/dQw4w9WgXcQ" }, link: { label: "Watch on Instagram", url: "https://instagram.com/p/xyz" }, uses: ["chicken-masala", "fake"], intro: "Spicy egg curry", ingredients: ["4 eggs", ""], steps: ["Boil eggs", "Make gravy"] };

test("defaults: all sections on, default banner, built-in recipes", () => {
  const c = mergeContent(null);
  assert.ok(Object.values(c.sections).every(Boolean));
  assert.deepEqual(liveBanners(c), [DEFAULT_BANNER]);
  const r = liveRecipes(c);
  assert.equal(r.length, 4);
  assert.equal(recipeHref(r[0]), "/recipes/andhra-chicken-curry/");
  assert.match(r[0].image, /^\/images\/products\/.+-1600\.webp$/);
});
test("content validation keeps good data and cleans it", () => {
  const out = validateContent({ sections: { banner: false }, banners: [{ type: "video", src: "/media/uploads/2026-12/a.mp4", link: "/products/", alt: "Promo" }], announcements: ["Diwali offer 10% off", ""], productImages: { "chilli-powder": "/media/uploads/x.webp", nope: "/media/uploads/y.webp" }, recipes: [goodRecipe] }, SLUGS);
  assert.equal(out.sections.banner, false);
  assert.equal(out.sections.hero, true);
  assert.equal(out.banners[0].type, "video");
  assert.deepEqual(out.announcements, ["Diwali offer 10% off"]);
  assert.deepEqual(Object.keys(out.productImages), ["chilli-powder"]);
  assert.deepEqual(out.recipes[0].uses, ["chicken-masala"]);
  assert.deepEqual(out.recipes[0].ingredients, ["4 eggs"]);
  assert.equal(recipeHref({ ...out.recipes[0], builtIn: false }), "/recipe/?r=egg-curry");
});
test("content validation blocks unsafe or broken input", () => {
  const bad = (x, re) => assert.throws(() => validateContent(x, SLUGS), re);
  bad({ banners: [{ src: "javascript:alert(1)" }] }, /uploaded file or an https/);
  bad({ banners: [{ src: "/media/uploads/a.jpg", link: "javascript:alert(1)" }] }, /must start with/);
  bad({ banners: [{ src: "/media/uploads/a.jpg", link: "//evil.com" }] }, /must start with/);
  bad({ recipes: [{ ...goodRecipe, slug: "Egg Curry!" }] }, /small letters/);
  bad({ recipes: [goodRecipe, goodRecipe] }, /same web address/);
  bad({ recipes: [{ ...goodRecipe, video: { type: "youtube", src: "https://example.com/v" } }] }, /YouTube/);
  bad({ recipes: [{ ...goodRecipe, image: "" }] }, /photo is required/);
  bad({ banners: Array.from({ length: 11 }, () => ({ src: "/media/uploads/a.jpg" })) }, /max 10/);
});
test("youtube links", () => {
  assert.equal(youtubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=3"), "dQw4w9WgXcQ");
  assert.equal(youtubeId("https://youtube.com/shorts/dQw4w9WgXcQ"), "dQw4w9WgXcQ");
  assert.equal(youtubeId("https://vimeo.com/1"), null);
});
test("built-in recipes convert to editable form", () => {
  const r = builtInRecipes()[0];
  assert.deepEqual(r.video, { type: "none", src: "" });
  assert.doesNotThrow(() => validateContent({ recipes: builtInRecipes() }, SLUGS));
});

const env = () => ({ ADMIN_PASSWORD: "pw123456", PRICING: memKV(), MEDIA: memR2() });
const auth = async (e) => ({ authorization: `Bearer ${await makeToken(e)}` });

test("admin content API: login required, save, public sees it", async () => {
  const e = env();
  const api = await fn("api/admin/content.js");
  assert.equal((await api.onRequestGet({ request: new Request("https://x"), env: e })).status, 401);
  const h = await auth(e);
  const bad = await api.onRequestPut({ request: new Request("https://x", { method: "PUT", headers: h, body: JSON.stringify({ banners: [{ src: "data:x" }] }) }), env: e });
  assert.equal(bad.status, 400);
  const ok = await api.onRequestPut({ request: new Request("https://x", { method: "PUT", headers: h, body: JSON.stringify({ sections: { banner: false }, recipes: [goodRecipe] }) }), env: e });
  assert.equal(ok.status, 200);
  const pub = await (await (await fn("api/content.js")).onRequestGet({ env: e })).json();
  assert.equal(pub.sections.banner, false);
  assert.equal(pub.recipes[0].slug, "egg-curry");
});
test("media: upload photo/video, reject other files, list, serve with range, delete", async () => {
  const e = env();
  const media = await fn("api/admin/media.js");
  const h = await auth(e);
  const up = (type, name, bytes) => media.onRequestPut({ request: new Request(`https://x/api/admin/media?name=${encodeURIComponent(name)}`, { method: "PUT", headers: { ...h, "content-type": type }, body: bytes }), env: e });
  assert.equal((await media.onRequestPut({ request: new Request("https://x/api/admin/media?name=a.jpg", { method: "PUT", headers: { "content-type": "image/jpeg" }, body: new Uint8Array([1]) }), env: e })).status, 401);
  assert.equal((await up("image/svg+xml", "logo.svg", new Uint8Array([60]))).status, 400);
  assert.equal((await up("text/html", "x.html", new Uint8Array([60]))).status, 400);
  const vid = new Uint8Array(1000).map((_, i) => i % 256);
  const r = await (await up("video/mp4", "Diwali Promo.MP4", vid)).json();
  assert.match(r.file.url, /^\/media\/uploads\/\d{4}-\d{2}\/[a-z0-9]+-diwali-promo\.mp4$/);
  await up("image/gif", "offer.gif", new Uint8Array([71, 73, 70]));
  const listed = await (await media.onRequestGet({ request: new Request("https://x", { headers: h }), env: e })).json();
  assert.equal(listed.files.length, 2);

  const serve = await fn("media/[[path]].js");
  const params = { path: r.file.key.split("/") };
  const full = await serve.onRequestGet({ request: new Request("https://x" + r.file.url), env: e, params });
  assert.equal(full.status, 200);
  assert.equal(full.headers.get("content-type"), "video/mp4");
  assert.equal((await full.arrayBuffer()).byteLength, 1000);
  const part = await serve.onRequestGet({ request: new Request("https://x" + r.file.url, { headers: { range: "bytes=100-199" } }), env: e, params });
  assert.equal(part.status, 206);
  assert.equal(part.headers.get("content-range"), "bytes 100-199/1000");
  assert.equal((await part.arrayBuffer()).byteLength, 100);
  assert.equal((await serve.onRequestGet({ request: new Request("https://x/media/secret"), env: e, params: { path: ["..", "secret"] } })).status, 404);

  assert.equal((await media.onRequestDelete({ request: new Request("https://x?key=../etc", { method: "DELETE", headers: h }), env: e })).status, 400);
  assert.equal((await media.onRequestDelete({ request: new Request(`https://x?key=${r.file.key}`, { method: "DELETE", headers: h }), env: e })).status, 200);
  assert.equal(e.MEDIA.m.size, 1);
});
test("media says clearly when R2 is not connected", async () => {
  const e = { ADMIN_PASSWORD: "pw123456" };
  const res = await (await fn("api/admin/media.js")).onRequestGet({ request: new Request("https://x", { headers: await auth(e) }), env: e });
  assert.equal(res.status, 503);
  assert.match((await res.json()).error, /MEDIA/);
});

test("farm steps: any number (1-12), each with photos, GIFs or videos", () => {
  const steps = Array.from({ length: 7 }, (_, i) => ({ title: `Step ${i + 1}`, text: "x", color: "#123456", media: [{ type: "image", src: "/media/uploads/2026-12/a.webp" }, { type: "video", src: "/media/uploads/2026-12/b.mp4" }] }));
  const out = validateContent({ farmSteps: steps }, SLUGS);
  assert.equal(out.farmSteps.length, 7);
  assert.deepEqual(out.farmSteps[0].media.map((m) => m.type), ["image", "video"]);
  assert.equal(validateContent({ farmSteps: null }, SLUGS).farmSteps, null);
  assert.throws(() => validateContent({ farmSteps: [] }, SLUGS), /between 1 and 12/);
  assert.throws(() => validateContent({ farmSteps: Array(13).fill({ title: "a" }) }, SLUGS), /between 1 and 12/);
  assert.throws(() => validateContent({ farmSteps: [{ title: "" }] }, SLUGS), /title is required/);
  assert.throws(() => validateContent({ farmSteps: [{ title: "a", media: [{ type: "image", src: "javascript:alert(1)" }] }] }, SLUGS), /uploaded file/);
  assert.throws(() => validateContent({ farmSteps: [{ title: "a", media: Array(13).fill({ src: "/media/uploads/x.webp" }) }] }, SLUGS), /max 12/);
});

test("page media spots: only known spots are kept, empty ones dropped", () => {
  const out = validateContent({ media: {
    "about.hero": [{ type: "video", src: "/media/uploads/2026-12/farm.mp4" }],
    "product.chilli-powder.gallery": [{ src: "/media/uploads/1.webp" }, { src: "/media/uploads/2.webp" }, { type: "video", src: "/media/uploads/3.mp4" }],
    "product.chilli-powder.made": [],
    "product.nope.gallery": [{ src: "/media/uploads/1.webp" }],
    "random.spot": [{ src: "/media/uploads/1.webp" }],
  } }, SLUGS);
  assert.deepEqual(Object.keys(out.media).sort(), ["about.hero", "product.chilli-powder.gallery"]);
  assert.equal(out.media["product.chilli-powder.gallery"][2].type, "video");
});
