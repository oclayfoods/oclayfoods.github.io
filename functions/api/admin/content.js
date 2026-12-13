// GET/PUT /api/admin/content (admin only) → edit banners, sections, recipes, product photos, top strip.
import { requireAdmin } from "../../../lib/admin-auth.js";
import { readContent, writeContent } from "../../../lib/content-store.js";
import { validateContent, ContentError } from "../../../lib/content.js";
import { base } from "../../../lib/catalog-store.js";
import { json } from "../../../lib/order.js";

const slugs = base.products.map((p) => p.slug);

export async function onRequestGet({ request, env }) {
  if (!(await requireAdmin(request, env))) return json({ error: "Please log in again." }, 401);
  return json({ content: await readContent(env), storage: Boolean(env.PRICING), media: Boolean(env.MEDIA) });
}

export async function onRequestPut({ request, env }) {
  if (!(await requireAdmin(request, env))) return json({ error: "Please log in again." }, 401);
  try {
    const clean = validateContent(await request.json().catch(() => null), slugs);
    await writeContent(env, clean);
    return json({ ok: true, content: await readContent(env) });
  } catch (e) {
    if (e instanceof ContentError) return json({ error: e.message }, 400);
    console.error(e);
    return json({ error: e.message || "Could not save." }, 500);
  }
}
