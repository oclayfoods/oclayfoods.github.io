// GET /api/catalog  →  live prices, MRP and stock for the website.
import { liveCatalog } from "../../lib/catalog-store.js";
import { publicCatalog } from "../../lib/pricing.js";

export async function onRequestGet({ env }) {
  const data = publicCatalog(await liveCatalog(env));
  return new Response(JSON.stringify(data), {
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=30" },
  });
}
