// Browser side: open Cashfree's hosted payment page.
const SDK = "https://sdk.cashfree.com/js/v3/cashfree.js";
export const PENDING_KEY = "oclay-pending-order";

function loadSdk() {
  if (window.Cashfree) return Promise.resolve();
  return new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = SDK;
    s.onload = res;
    s.onerror = () => rej(new Error("Payment page could not load. Check your internet connection and try again."));
    document.head.append(s);
  });
}

// Calls our server, then sends the customer to Cashfree (same tab).
export async function startPayment(path, body) {
  const [order] = await Promise.all([postJson(path, body), loadSdk()]);
  try { localStorage.setItem(PENDING_KEY, JSON.stringify({ orderId: order.orderId, at: Date.now() })); } catch {}
  const cashfree = window.Cashfree({ mode: order.mode });
  const result = await cashfree.checkout({ paymentSessionId: order.paymentSessionId, redirectTarget: "_self" });
  if (result?.error) throw new Error(result.error.message || "Payment could not start. Please try again.");
  return order;
}

export async function postJson(path, body) {
  const r = await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const isJson = (r.headers.get("content-type") || "").includes("json");
  const data = isJson ? await r.json().catch(() => ({})) : {};
  if (!r.ok || !isJson) {
    if (r.status === 404 || !isJson) throw new Error("Online payment works on the live website, or on your computer with START-WEBSITE.bat (port 8788). It does not work in DESIGN-MODE (port 3000).");
    throw new Error(data.error || "Something went wrong. Please try again.");
  }
  return data;
}
