// Owner-editable website content (admin page → "Banners & sections", "Recipes").
// Shared by the browser and the server. Stored in Cloudflare KV as one JSON document.
import defaultRecipes from "../data/recipes.js";

export const SECTIONS = [
  { id: "hero", label: "Hero slider (top)" },
  { id: "trust", label: "Trust strip (Lab-tested, 100% veg…)" },
  { id: "products", label: "Products you will love" },
  { id: "banner", label: "Big banner (photos / GIF / video)" },
  { id: "lab", label: "Scan the pack: lab reports" },
  { id: "farm", label: "From the farm to your kitchen" },
  { id: "promise", label: "Our promise (green band)" },
  { id: "recipes", label: "Recipes" },
  { id: "cta", label: "Distributor + WhatsApp boxes" },
];

export const DEFAULT_ANNOUNCEMENTS = [
  "Every batch lab-tested",
  "Free delivery above ₹{freeAbove}",
  "100% vegetarian, no artificial colour",
  "స్వచ్ఛమైన రుచి, నమ్మకమైన నాణ్యత",
];

export const DEFAULT_BANNER = {
  id: "default",
  enabled: true,
  type: "image",
  src: "/images/banner/banner-1600.webp",
  mobileSrc: "/images/banner/banner-mobile-1600.webp",
  link: "",
  alt: "OCLAY spices and oils: Nature's goodness in every home",
};

// Built-in recipes use image "bases" (e.g. products/chilli-powder/hero). Make them full URLs.
export const toSrc = (v, size = 1600) => (!v ? "" : v.startsWith("/") || v.startsWith("https://") ? v : `/images/${v}-${size}.webp`);

export const builtInRecipes = () =>
  defaultRecipes.map((r) => ({ ...r, image: toSrc(r.image), video: { type: "none", src: "" }, link: { label: "", url: "" }, enabled: true, builtIn: true }));

export const DEFAULT_CONTENT = {
  updatedAt: null,
  sections: Object.fromEntries(SECTIONS.map((s) => [s.id, true])),
  banners: null, // null = default OCLAY banner
  announcements: null, // null = default messages
  productImages: {},
  farmSteps: null, // null = built-in steps (data/steps.js)
  media: {}, // photo/video sets for page spots, see mediaSlots()
  recipes: null, // null = built-in recipes
};

export function mergeContent(saved) {
  const s = saved && typeof saved === "object" ? saved : {};
  return {
    ...DEFAULT_CONTENT,
    updatedAt: s.updatedAt || null,
    sections: { ...DEFAULT_CONTENT.sections, ...(s.sections || {}) },
    banners: Array.isArray(s.banners) ? s.banners : null,
    announcements: Array.isArray(s.announcements) ? s.announcements : null,
    productImages: s.productImages && typeof s.productImages === "object" ? s.productImages : {},
    farmSteps: Array.isArray(s.farmSteps) ? s.farmSteps : null,
    media: s.media && typeof s.media === "object" ? s.media : {},
    recipes: Array.isArray(s.recipes) ? s.recipes : null,
  };
}

// What the website shows
export const liveBanners = (c) => (c.banners ? c.banners.filter((b) => b.enabled !== false && b.src) : [DEFAULT_BANNER]);
export const liveRecipes = (c) => {
  const builtInSlugs = new Set(defaultRecipes.map((r) => r.slug));
  const list = c.recipes || builtInRecipes();
  return list.filter((r) => r.enabled !== false).map((r) => ({ ...r, builtIn: builtInSlugs.has(r.slug) }));
};
export const recipeHref = (r) => (r.builtIn ? `/recipes/${r.slug}/` : `/recipe/?r=${encodeURIComponent(r.slug)}`);

export function youtubeId(url) {
  const m = String(url || "").match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/);
  return m ? m[1] : null;
}

/* ---------------- validation (server) ---------------- */
export class ContentError extends Error {}

const str = (v, max, label, { min = 0, required = false } = {}) => {
  const s = String(v ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim();
  if (required && s.length < Math.max(1, min)) throw new ContentError(`${label} is required${min > 1 ? ` (at least ${min} characters)` : ""}.`);
  if (s.length > max) throw new ContentError(`${label} is too long (max ${max} characters).`);
  return s;
};
// Only our own uploads/images or https links. Blocks javascript: and other schemes.
const src = (v, label, required = false) => {
  const s = str(v, 500, label, { required });
  if (!s) return "";
  if (!/^(\/media\/uploads\/|\/images\/|https:\/\/)/.test(s) || /["'<>\s]/.test(s)) throw new ContentError(`${label}: use an uploaded file or an https:// link.`);
  return s;
};
const link = (v, label) => {
  const s = str(v, 300, label);
  if (!s) return "";
  if (!/^(\/(?!\/)|https:\/\/)/.test(s) || /["'<>\s]/.test(s)) throw new ContentError(`${label}: must start with / (page on this site) or https://`);
  return s;
};
const list = (v, maxItems, maxLen, label) => {
  if (!Array.isArray(v)) return [];
  if (v.length > maxItems) throw new ContentError(`${label}: max ${maxItems} items.`);
  return v.map((x, i) => str(x, maxLen, `${label} ${i + 1}`)).filter(Boolean);
};

// A "media set" = one or more photos / GIFs / videos shown in one spot.
// One item shows on its own; two or more play as a slideshow.
export const MAX_SET = 12;
export const MAX_STEPS = 12;
export const STEP_COLORS = ["#D92D20", "#2F8F3A", "#E89B00", "#0D4F26", "#8A3B12", "#0E7490", "#C2410C", "#7A5AF8"];
const mediaSet = (v, label) => {
  if (v === null || v === undefined) return [];
  if (!Array.isArray(v)) throw new ContentError(`${label}: wrong format.`);
  if (v.length > MAX_SET) throw new ContentError(`${label}: max ${MAX_SET} photos/videos.`);
  return v.map((m, i) => ({
    type: m?.type === "video" ? "video" : "image",
    src: src(m?.src, `${label} ${i + 1}`, true),
    alt: str(m?.alt, 140, `${label} ${i + 1} description`),
  }));
};

// Every page spot that takes a media set. products: [{slug, name}]
export function mediaSlots(products = []) {
  return [
    { id: "about.hero", group: "Pages", label: "About page — main photo", hint: "Landscape, 1600 × 1000 px" },
    { id: "distributors.banner", group: "Pages", label: "Distributors page — photo beside the form", hint: "Landscape, 1600 × 1000 px" },
    ...products.flatMap((p) => [
      { id: `product.${p.slug}.gallery`, group: p.name, label: "Product page gallery", hint: "Square, 1200 × 1200 px. First one shows big; the rest as thumbnails." },
      { id: `product.${p.slug}.made`, group: p.name, label: "Product page — “how it is made” photo", hint: "Landscape, 1600 × 1000 px" },
    ]),
  ];
}

// productSlugs: list of valid product slugs (from data/products.js)
export function validateContent(input, productSlugs = []) {
  if (!input || typeof input !== "object") throw new ContentError("Nothing to save.");
  const out = { updatedAt: new Date().toISOString() };

  out.sections = {};
  for (const s of SECTIONS) out.sections[s.id] = input.sections?.[s.id] !== false;

  if (input.banners === null || input.banners === undefined) out.banners = null;
  else {
    if (!Array.isArray(input.banners) || input.banners.length > 10) throw new ContentError("Banners: max 10.");
    out.banners = input.banners.map((b, i) => {
      const n = `Banner ${i + 1}`;
      const type = b?.type === "video" ? "video" : "image";
      return {
        id: str(b?.id, 40, `${n} id`) || `b${i}${Date.now().toString(36)}`,
        enabled: b?.enabled !== false,
        type,
        src: src(b?.src, `${n} file`, true),
        mobileSrc: src(b?.mobileSrc, `${n} mobile file`),
        link: link(b?.link, `${n} link`),
        alt: str(b?.alt, 140, `${n} description`),
      };
    });
  }

  out.announcements = input.announcements === null || input.announcements === undefined ? null : list(input.announcements, 6, 90, "Top strip message");

  out.productImages = {};
  const slugs = new Set(productSlugs);
  for (const [slug, v] of Object.entries(input.productImages || {})) {
    if (!slugs.has(slug)) continue;
    const s = src(v, `Photo for ${slug}`);
    if (s) out.productImages[slug] = s;
  }

  if (input.farmSteps === null || input.farmSteps === undefined) out.farmSteps = null;
  else {
    if (!Array.isArray(input.farmSteps) || input.farmSteps.length < 1 || input.farmSteps.length > MAX_STEPS) throw new ContentError(`Farm steps: keep between 1 and ${MAX_STEPS} steps.`);
    out.farmSteps = input.farmSteps.map((st, i) => {
      const n = `Step ${i + 1}`;
      return {
        id: str(st?.id, 40, `${n} id`) || `s${i}${Date.now().toString(36)}`,
        title: str(st?.title, 60, `${n} title`, { required: true }),
        text: str(st?.text, 220, `${n} text`),
        color: /^#[0-9a-fA-F]{6}$/.test(st?.color || "") ? st.color : STEP_COLORS[i % STEP_COLORS.length],
        media: mediaSet(st?.media, `${n} photos/videos`),
      };
    });
  }

  out.media = {};
  const slotIds = new Set(mediaSlots(productSlugs.map((slug) => ({ slug, name: slug }))).map((x) => x.id));
  for (const [k, v] of Object.entries(input.media || {})) {
    if (!slotIds.has(k)) continue;
    const set = mediaSet(v, `Photos/videos for ${k}`);
    if (set.length) out.media[k] = set;
  }

  if (input.recipes === null || input.recipes === undefined) out.recipes = null;
  else {
    if (!Array.isArray(input.recipes) || input.recipes.length > 40) throw new ContentError("Recipes: max 40.");
    const seen = new Set();
    out.recipes = input.recipes.map((r, i) => {
      const title = str(r?.title, 80, `Recipe ${i + 1} title`, { min: 3, required: true });
      const n = `"${title}"`;
      const slug = str(r?.slug, 60, `${n} web address`, { required: true }).toLowerCase();
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length < 3) throw new ContentError(`${n}: web address can use only small letters, numbers and dashes.`);
      if (seen.has(slug)) throw new ContentError(`Two recipes use the same web address: ${slug}`);
      seen.add(slug);
      const vtype = ["upload", "youtube"].includes(r?.video?.type) ? r.video.type : "none";
      let vsrc = "";
      if (vtype === "upload") vsrc = src(r?.video?.src, `${n} video`, true);
      if (vtype === "youtube") {
        vsrc = link(r?.video?.src, `${n} YouTube link`);
        if (!youtubeId(vsrc)) throw new ContentError(`${n}: paste a full YouTube video link (youtube.com/watch?v=… or youtu.be/…).`);
      }
      const color = /^#[0-9a-fA-F]{6}$/.test(r?.color || "") ? r.color : "#D92D20";
      return {
        slug,
        title,
        te: str(r?.te, 80, `${n} Telugu name`),
        time: str(r?.time, 20, `${n} time`),
        serves: str(r?.serves, 20, `${n} serves`),
        level: str(r?.level, 20, `${n} level`),
        color,
        image: src(r?.image, `${n} photo`, true),
        video: { type: vtype, src: vsrc },
        link: { label: str(r?.link?.label, 40, `${n} button text`), url: link(r?.link?.url, `${n} button link`) },
        uses: (Array.isArray(r?.uses) ? r.uses : []).filter((u) => slugs.has(u)).slice(0, 6),
        intro: str(r?.intro, 300, `${n} short description`),
        ingredients: list(r?.ingredients, 30, 150, `${n} ingredient`),
        steps: list(r?.steps, 30, 600, `${n} step`),
        enabled: r?.enabled !== false,
      };
    });
  }

  if (JSON.stringify(out).length > 250_000) throw new ContentError("Too much content to save at once.");
  return out;
}

/* ---------------- media rules ---------------- */
export const MEDIA_TYPES = {
  "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "image/avif": "avif",
  "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov",
};
export const MAX_UPLOAD_MB = 95;
