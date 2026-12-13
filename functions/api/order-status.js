// GET /api/order-status?order_id=OC261212-ABCDE  →  { status: "PAID" | "ACTIVE" | ..., amount }
import { json, saveOrder, OrderError } from "../../lib/order.js";
import { getCashfreeOrder, ORDER_ID_RE } from "../../lib/cashfree.js";

export async function onRequestGet({ request, env }) {
  try {
    const id = new URL(request.url).searchParams.get("order_id") || "";
    if (!ORDER_ID_RE.test(id)) throw new OrderError("Invalid order number.");
    const o = await getCashfreeOrder(env, id);
    if (o.status === "PAID") await saveOrder(env, `order:${id}`, { status: "paid" });
    return json({ orderId: o.orderId, status: o.status, paid: o.status === "PAID", amount: o.amount });
  } catch (err) {
    if (err instanceof OrderError) return json({ error: err.message }, err.status);
    console.error(err);
    return json({ error: "Could not check the payment." }, 500);
  }
}
