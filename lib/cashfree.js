// Cashfree Payment Gateway (server side). Docs: https://www.cashfree.com/docs/api-reference/payments/latest/orders/create
// Env: CASHFREE_APP_ID, CASHFREE_SECRET_KEY, CASHFREE_ENV = "sandbox" (test) | "production" (live)
import { OrderError } from "./order.js";

export const API_VERSION = "2025-01-01";

export function cashfreeMode(env) {
  return String(env.CASHFREE_ENV || "").toLowerCase() === "production" ? "production" : "sandbox";
}

function config(env) {
  if (!env.CASHFREE_APP_ID || !env.CASHFREE_SECRET_KEY) {
    throw new OrderError("Online payment is not set up yet. Please order on WhatsApp: +91 81219 55493.", 503);
  }
  const base = cashfreeMode(env) === "production" ? "https://api.cashfree.com/pg" : "https://sandbox.cashfree.com/pg";
  const headers = {
    "content-type": "application/json",
    "x-api-version": API_VERSION,
    "x-client-id": env.CASHFREE_APP_ID,
    "x-client-secret": env.CASHFREE_SECRET_KEY,
  };
  return { base, headers };
}

// Creates an order and returns { orderId, paymentSessionId }.
export async function createCashfreeOrder(env, { orderId, amount, customer, returnUrl, notifyUrl, note, tags }) {
  const { base, headers } = config(env);
  const body = {
    order_id: orderId,
    order_amount: amount,
    order_currency: "INR",
    customer_details: {
      customer_id: `C${customer.phone}`,
      customer_phone: customer.phone,
      customer_name: customer.name,
      ...(customer.email ? { customer_email: customer.email } : {}),
    },
    order_meta: {
      return_url: returnUrl,
      ...(notifyUrl && notifyUrl.startsWith("https://") ? { notify_url: notifyUrl } : {}),
    },
    ...(note && note.length >= 3 ? { order_note: note.slice(0, 200) } : {}),
    ...(tags ? { order_tags: tags } : {}),
  };
  const res = await fetch(`${base}/orders`, { method: "POST", headers: { ...headers, "x-idempotency-key": crypto.randomUUID() }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.payment_session_id) {
    console.error("Cashfree create order failed", res.status, data?.code, data?.message);
    throw new OrderError("Could not start the payment. Please try again in a minute.", 502);
  }
  return { orderId: data.order_id, paymentSessionId: data.payment_session_id };
}

// Reads the order from Cashfree: status is ACTIVE (not paid yet), PAID, EXPIRED or TERMINATED.
export async function getCashfreeOrder(env, orderId) {
  const { base, headers } = config(env);
  const res = await fetch(`${base}/orders/${encodeURIComponent(orderId)}`, { headers });
  const data = await res.json().catch(() => ({}));
  if (res.status === 404) throw new OrderError("Order not found.", 404);
  if (!res.ok) {
    console.error("Cashfree get order failed", res.status, data?.message);
    throw new OrderError("Could not check the payment right now. Please refresh in a minute.", 502);
  }
  return { orderId: data.order_id, status: data.order_status, amount: data.order_amount, tags: data.order_tags || {} };
}

export const ORDER_ID_RE = /^O[CP]\d{6}-[0-9A-Z]{5}$/;
