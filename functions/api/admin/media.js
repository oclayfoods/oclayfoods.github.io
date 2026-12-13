// Media library (admin only), files kept in Cloudflare R2 (binding: MEDIA).
// GET    /api/admin/media                     → list files
// PUT    /api/admin/media?name=photo.jpg      → upload (raw file body, Content-Type = file type)
// DELETE /api/admin/media?key=uploads/...     → delete
import { requireAdmin } from "../../../lib/admin-auth.js";
import { MEDIA_TYPES, MAX_UPLOAD_MB } from "../../../lib/content.js";
import { json } from "../../../lib/order.js";

const noStorage = () => json({ error: "File storage is not connected. In Cloudflare, add an R2 bucket binding named MEDIA (README step 5)." }, 503);
const urlOf = (key) => `/media/${key}`;

export async function onRequestGet({ request, env }) {
  if (!(await requireAdmin(request, env))) return json({ error: "Please log in again." }, 401);
  if (!env.MEDIA) return noStorage();
  const files = [];
  let cursor;
  do {
    const page = await env.MEDIA.list({ prefix: "uploads/", cursor, include: ["httpMetadata", "customMetadata"] });
    for (const o of page.objects) {
      files.push({ key: o.key, url: urlOf(o.key), size: o.size, uploaded: o.uploaded, type: o.httpMetadata?.contentType || "", name: o.customMetadata?.name || o.key.split("/").pop() });
    }
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor && files.length < 2000);
  files.sort((a, b) => String(b.uploaded).localeCompare(String(a.uploaded)));
  return json({ files });
}

export async function onRequestPut({ request, env }) {
  if (!(await requireAdmin(request, env))) return json({ error: "Please log in again." }, 401);
  if (!env.MEDIA) return noStorage();
  const type = (request.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  const ext = MEDIA_TYPES[type];
  if (!ext) return json({ error: "Only photos (JPG, PNG, WebP, GIF, AVIF) and videos (MP4, WebM, MOV) can be uploaded." }, 400);
  const size = Number(request.headers.get("content-length") || 0);
  if (size > MAX_UPLOAD_MB * 1024 * 1024) return json({ error: `File is too big. Max ${MAX_UPLOAD_MB} MB. Compress the video and try again.` }, 413);

  const rawName = new URL(request.url).searchParams.get("name") || `file.${ext}`;
  const safe = rawName.toLowerCase().replace(/\.[a-z0-9]+$/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "file";
  const month = new Date().toISOString().slice(0, 7);
  const key = `uploads/${month}/${Date.now().toString(36)}-${safe}.${ext}`;

  const body = size ? request.body : await request.arrayBuffer();
  const obj = await env.MEDIA.put(key, body, {
    httpMetadata: { contentType: type, cacheControl: "public, max-age=31536000, immutable" },
    customMetadata: { name: rawName.slice(0, 120) },
  });
  return json({ ok: true, file: { key, url: urlOf(key), size: obj?.size ?? size, type, name: rawName } });
}

export async function onRequestDelete({ request, env }) {
  if (!(await requireAdmin(request, env))) return json({ error: "Please log in again." }, 401);
  if (!env.MEDIA) return noStorage();
  const key = new URL(request.url).searchParams.get("key") || "";
  if (!/^uploads\/[\w./-]+$/.test(key) || key.includes("..")) return json({ error: "Invalid file." }, 400);
  await env.MEDIA.delete(key);
  return json({ ok: true });
}
