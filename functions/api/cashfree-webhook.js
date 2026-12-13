// POST /api/cashfree-webhook  →  Cashfree tells us about payments even if the customer closes the browser.
// Signature = Base64(HMAC-SHA256(x-webhook-timestamp + rawBody, CASHFREE_SECRET_KEY)).
import { hmacBase64, safeEqual, saveOrder, json } from "../../lib/order.js";

export async function onRequestPost({ request, env }) {
  if (!env.CASHFREE_SECRET_KEY) return json({ error: "not configured" }, 503);
  const raw = await request.text();
  const ts = request.headers.get("x-webhook-timestamp") || "";
  const sig = request.headers.get("x-webhook-signature") || "";
  if (!ts || !sig || !safeEqual(await hmacBase64(env.CASHFREE_SECRET_KEY, ts + raw), sig)) return json({ error: "bad signature" }, 401);

  let evt;
  try { evt = JSON.parse(raw); } catch { return json({ error: "bad json" }, 400); }
  const orderId = evt?.data?.order?.order_id;
  const p = evt?.data?.payment || {};
  if (orderId) {
    const status = { SUCCESS: "paid", FAILED: "failed", USER_DROPPED: "dropped" }[p.payment_status] || String(p.payment_status || evt.type || "update").toLowerCase();
    await saveOrder(env, `order:${orderId}`, { status, paymentId: p.cf_payment_id ? String(p.cf_payment_id) : undefined, method: p.payment_group, webhookAt: new Date().toISOString() });
  }
  return json({ ok: true });
}
