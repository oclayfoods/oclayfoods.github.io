// GET /api/content → banners, section on/off, recipes, product photos for the website.
import { readContent } from "../../lib/content-store.js";

export async function onRequestGet({ env }) {
  return new Response(JSON.stringify(await readContent(env)), {
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=30" },
  });
}
