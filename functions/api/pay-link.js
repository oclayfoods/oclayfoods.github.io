// POST /api/pay-link  →  direct payment (oclay.co.in/pay/): any amount, e.g. for WhatsApp orders.
import { makeReceipt, saveOrder, json, OrderError } from "../../lib/order.js";
import { createCashfreeOrder, cashfreeMode } from "../../lib/cashfree.js";

const clean = (v, max) => String(v ?? "").replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);

export async function onRequestPost({ request, env }) {
  try {
    const b = await request.json().catch(() => ({}));
    const amount = Math.round(Number(b.amount) * 100) / 100;
    if (!Number.isFinite(amount) || amount < 1 || amount > 200000) throw new OrderError("Enter an amount between ₹1 and ₹2,00,000.");
    const name = clean(b.name, 80);
    const phone = String(b.phone ?? "").replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
    const email = clean(b.email, 120);
    const note = clean(b.note, 180);
    if (name.length < 3) throw new OrderError("Enter your full name (at least 3 letters).");
    if (!/^[6-9]\d{9}$/.test(phone)) throw new OrderError("Enter a valid 10-digit mobile number.");
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new OrderError("Enter a valid email address, or leave it empty.");

    const receipt = makeReceipt(new Date(), Math.random, "OP");
    const origin = new URL(request.url).origin;
    const { orderId, paymentSessionId } = await createCashfreeOrder(env, {
      orderId: receipt,
      amount,
      customer: { name, phone, email },
      returnUrl: `${origin}/order-status/?order_id=${receipt}`,
      notifyUrl: `${origin}/api/cashfree-webhook`,
      note: note || `OCLAY direct payment ${receipt}`,
      tags: { type: "direct payment", customer_name: name, phone, ...(note ? { note } : {}) },
    });
    await saveOrder(env, `order:${orderId}`, { type: "direct", status: "created", amount, customer: { name, phone, email }, note, createdAt: new Date().toISOString() });
    return json({ orderId, paymentSessionId, mode: cashfreeMode(env), amount });
  } catch (err) {
    if (err instanceof OrderError) return json({ error: err.message }, err.status);
    console.error(err);
    return json({ error: "Something went wrong. Please try again." }, 500);
  }
}
