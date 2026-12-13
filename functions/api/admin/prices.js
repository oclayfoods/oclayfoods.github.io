// GET /api/admin/prices  →  current prices (admin only)
// PUT /api/admin/prices  →  save new prices (admin only)
import { requireAdmin } from "../../../lib/admin-auth.js";
import { readOverrides, writeOverrides, base } from "../../../lib/catalog-store.js";
import { mergeCatalog, validateOverrides, PricingError } from "../../../lib/pricing.js";
import { json } from "../../../lib/order.js";

const view = (overrides, env) => ({
  catalog: mergeCatalog(base, overrides),
  defaults: base,
  storage: Boolean(env.PRICING),
});

export async function onRequestGet({ request, env }) {
  if (!(await requireAdmin(request, env))) return json({ error: "Please log in again." }, 401);
  return json(view(await readOverrides(env), env));
}

export async function onRequestPut({ request, env }) {
  if (!(await requireAdmin(request, env))) return json({ error: "Please log in again." }, 401);
  try {
    const clean = validateOverrides(base, await request.json().catch(() => null));
    await writeOverrides(env, clean);
    return json({ ok: true, ...view(clean, env) });
  } catch (e) {
    if (e instanceof PricingError) return json({ error: e.message }, 400);
    console.error(e);
    return json({ error: e.message || "Could not save prices." }, 500);
  }
}
