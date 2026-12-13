// GET /api/health → quick setup check (never shows secrets).
import { cashfreeMode } from "../../lib/cashfree.js";

export function onRequestGet({ env }) {
  return Response.json({
    ok: true,
    payments: Boolean(env.CASHFREE_APP_ID && env.CASHFREE_SECRET_KEY),
    mode: cashfreeMode(env),
    priceStorage: Boolean(env.PRICING),
    adminPassword: Boolean(env.ADMIN_PASSWORD),
    orderStorage: Boolean(env.ORDERS),
    mediaStorage: Boolean(env.MEDIA),
  });
}
