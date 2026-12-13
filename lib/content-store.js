// Website content (banners, sections, recipes…) in Cloudflare KV. Uses the same PRICING binding.
import { mergeContent } from "./content.js";

const KEY = "content:v1";

export async function readContent(env) {
  if (!env.PRICING) return mergeContent(null);
  try { return mergeContent(JSON.parse((await env.PRICING.get(KEY)) || "null")); } catch { return mergeContent(null); }
}

export async function writeContent(env, content) {
  if (!env.PRICING) throw new Error("Storage is not connected. Add the KV binding named PRICING in Cloudflare.");
  await env.PRICING.put(KEY, JSON.stringify(content));
  await env.PRICING.put(`content-history:${content.updatedAt}`, JSON.stringify(content), { expirationTtl: 60 * 60 * 24 * 90 });
}
