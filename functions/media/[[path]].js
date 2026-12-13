// GET /media/uploads/... → serves uploaded photos and videos from R2 (supports video seeking).
const TYPES_INLINE = /^(image\/(jpeg|png|webp|gif|avif)|video\/(mp4|webm|quicktime))$/;

function parseRange(header) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(header || "");
  if (!m || (m[1] === "" && m[2] === "")) return undefined;
  if (m[1] === "") return { suffix: Number(m[2]) };
  const offset = Number(m[1]);
  return m[2] === "" ? { offset } : { offset, length: Number(m[2]) - offset + 1 };
}

async function serve({ request, env, params }, head = false) {
  if (!env.MEDIA) return new Response("Media storage not connected", { status: 503 });
  const key = (Array.isArray(params.path) ? params.path : [params.path]).join("/");
  if (!key.startsWith("uploads/") || key.includes("..")) return new Response("Not found", { status: 404 });

  const range = parseRange(request.headers.get("range"));
  const obj = head ? await env.MEDIA.head(key) : await env.MEDIA.get(key, range ? { range } : {});
  if (!obj) return new Response("Not found", { status: 404 });

  const headers = new Headers();
  obj.writeHttpMetadata(headers);
  headers.set("etag", obj.httpEtag);
  headers.set("accept-ranges", "bytes");
  headers.set("x-content-type-options", "nosniff");
  if (!headers.get("cache-control")) headers.set("cache-control", "public, max-age=31536000, immutable");
  if (!TYPES_INLINE.test(headers.get("content-type") || "")) headers.set("content-disposition", "attachment");

  if (!head && range && obj.range) {
    const r = obj.range;
    const start = "suffix" in r ? obj.size - r.suffix : r.offset;
    const len = "length" in r && r.length !== undefined ? r.length : obj.size - start;
    if (start >= obj.size || start < 0) return new Response(null, { status: 416, headers: { "content-range": `bytes */${obj.size}` } });
    headers.set("content-range", `bytes ${start}-${start + len - 1}/${obj.size}`);
    headers.set("content-length", String(len));
    return new Response(obj.body, { status: 206, headers });
  }
  headers.set("content-length", String(obj.size));
  return new Response(head ? null : obj.body, { status: 200, headers });
}

export const onRequestGet = (ctx) => serve(ctx);
export const onRequestHead = (ctx) => serve(ctx, true);
