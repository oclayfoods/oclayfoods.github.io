// Reads/writes price overrides in Cloudflare KV (binding: PRICING).
import base from "../data/products.json" with { type: "json" };
import { mergeCatalog } from "./pricing.js";

const KEY = "pricing:v1";

export async function readOverrides(env) {
  if (!env.PRICING) return null;
  try { return JSON.parse((await env.PRICING.get(KEY)) || "null"); } catch { return null; }
}

export async function writeOverrides(env, overrides) {
  if (!env.PRICING) throw new Error("PRICING storage is not connected. Add the KV binding named PRICING in Cloudflare.");
  await env.PRICING.put(KEY, JSON.stringify(overrides));
  // keep a short history so a mistake can be undone from the Cloudflare dashboard
  await env.PRICING.put(`history:${overrides.updatedAt}`, JSON.stringify(overrides), { expirationTtl: 60 * 60 * 24 * 90 });
}

export async function liveCatalog(env) {
  return mergeCatalog(base, await readOverrides(env));
}

export { base };
