// POST /api/create-order  →  creates a Cashfree order for the cart (LIVE prices from the admin page).
import { liveCatalog } from "../../lib/catalog-store.js";
import { validateCustomer, priceItems, makeReceipt, buildNotes, saveOrder, json, OrderError } from "../../lib/order.js";
import { createCashfreeOrder, cashfreeMode } from "../../lib/cashfree.js";

export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json().catch(() => { throw new OrderError("Invalid request."); });
    const catalog = await liveCatalog(env);
    const customer = validateCustomer(body.customer, catalog);
    const priced = priceItems(body.items, catalog);
    const receipt = makeReceipt();
    const origin = new URL(request.url).origin;

    const { orderId, paymentSessionId } = await createCashfreeOrder(env, {
      orderId: receipt,
      amount: priced.total,
      customer,
      returnUrl: `${origin}/order-status/?order_id=${receipt}`,
      notifyUrl: `${origin}/api/cashfree-webhook`,
      note: `OCLAY website order ${receipt}`,
      tags: buildNotes(customer, priced),
    });

    await saveOrder(env, `order:${orderId}`, { type: "shop", status: "created", customer, ...priced, createdAt: new Date().toISOString() });
    return json({ orderId, paymentSessionId, mode: cashfreeMode(env), amount: priced.total });
  } catch (err) {
    if (err instanceof OrderError) return json({ error: err.message }, err.status);
    console.error(err);
    return json({ error: "Something went wrong. Please try again." }, 500);
  }
}
