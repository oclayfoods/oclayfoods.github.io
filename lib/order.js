// Server-side order logic (runs on Cloudflare Pages Functions; plain JS, testable in Node).
// Never trust prices from the browser: the amount is always rebuilt from products.json.

export class OrderError extends Error {
  constructor(message, status = 400) { super(message); this.status = status; }
}

const clean = (v, max) => String(v ?? "").replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);

export function validateCustomer(input, catalog) {
  const c = input && typeof input === "object" ? input : {};
  const out = {
    name: clean(c.name, 80),
    phone: String(c.phone ?? "").replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, ""),
    email: clean(c.email, 120),
    address: clean(c.address, 220),
    landmark: clean(c.landmark, 100),
    city: clean(c.city, 60),
    district: clean(c.district, 60),
    state: clean(c.state, 40),
    pincode: String(c.pincode ?? "").replace(/\s/g, ""),
  };
  if (out.name.length < 3) throw new OrderError("Enter your full name (at least 3 letters).");
  if (!/^[6-9]\d{9}$/.test(out.phone)) throw new OrderError("Enter a valid 10-digit mobile number.");
  if (out.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(out.email)) throw new OrderError("Enter a valid email address, or leave it empty.");
  if (out.address.length < 6) throw new OrderError("Enter your house number and street.");
  if (out.city.length < 2) throw new OrderError("Enter your city or town.");
  if (!catalog.shipping.states.includes(out.state)) throw new OrderError(`We currently deliver only in ${catalog.shipping.states.join(" and ")}.`);
  if (!out.district) throw new OrderError("Select your district.");
  if (!/^5\d{5}$/.test(out.pincode)) throw new OrderError("Enter a valid 6-digit Andhra Pradesh or Telangana pincode.");
  return out;
}

export function priceItems(items, catalog) {
  if (!Array.isArray(items) || items.length === 0) throw new OrderError("Your cart is empty.");
  if (items.length > 30) throw new OrderError("Too many items in one order.");
  const byId = new Map();
  for (const p of catalog.products) for (const v of p.variants) byId.set(v.id, { product: p, variant: v });

  const merged = new Map();
  for (const it of items) {
    const id = String(it?.id ?? "");
    const qty = Number(it?.qty);
    if (!byId.has(id)) throw new OrderError("A product in your cart is no longer available. Please refresh the page.");
    if (!Number.isInteger(qty) || qty < 1 || qty > 20) throw new OrderError("Quantity must be between 1 and 20.");
    const { product, variant } = byId.get(id);
    if (variant.inStock === false) throw new OrderError(`${product.name} ${variant.label} is out of stock. Please remove it from your cart.`);
    merged.set(id, Math.min(20, (merged.get(id) || 0) + qty));
  }
  const lines = [...merged].map(([id, qty]) => {
    const { product, variant } = byId.get(id);
    return { id, name: product.name, label: variant.label, qty, price: variant.price, amount: variant.price * qty };
  });
  const subtotal = lines.reduce((s, l) => s + l.amount, 0);
  const shipping = subtotal >= catalog.shipping.freeAbove ? 0 : catalog.shipping.charge;
  return { lines, subtotal, shipping, total: subtotal + shipping };
}

export function makeReceipt(now = new Date(), rand = Math.random, prefix = "OC") {
  const ist = new Date(now.getTime() + 5.5 * 3600e3);
  const d = ist.toISOString().slice(2, 10).replace(/-/g, "");
  const r = Math.floor(rand() * 36 ** 5).toString(36).toUpperCase().padStart(5, "0");
  return `${prefix}${d}-${r}`;
}

// Order details saved as Cashfree "order_tags" (max 10 tags, values 1-255 chars).
// They show up in the Cashfree dashboard, so you can see address and items without a database.
export function buildNotes(customer, priced) {
  const cut = (s) => String(s).slice(0, 255);
  return {
    customer_name: cut(customer.name),
    phone: cut(customer.phone),
    email: cut(customer.email || "-"),
    address: cut([customer.address, customer.landmark].filter(Boolean).join(", ")),
    city_district: cut(`${customer.city}, ${customer.district}`),
    state_pincode: cut(`${customer.state} - ${customer.pincode}`),
    items: cut(priced.lines.map((l) => `${l.name} ${l.label} x${l.qty}`).join("; ")),
    subtotal: String(priced.subtotal),
    delivery: String(priced.shipping),
  };
}

/* ---------- crypto helpers (Web Crypto: works in Workers and Node 18+) ---------- */
export async function hmacHex(secret, message) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, typeof message === "string" ? enc.encode(message) : message);
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function hmacBase64(secret, message) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(message)));
  let bin = "";
  for (const b of sig) bin += String.fromCharCode(b);
  return btoa(bin);
}

export function safeEqual(a, b) {
  a = String(a); b = String(b);
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

// Optional: save orders in a Cloudflare KV namespace bound as ORDERS.
export async function saveOrder(env, key, data) {
  if (!env.ORDERS) return;
  try {
    const prev = JSON.parse((await env.ORDERS.get(key)) || "{}");
    await env.ORDERS.put(key, JSON.stringify({ ...prev, ...data, updatedAt: new Date().toISOString() }));
  } catch (e) { console.error("KV save failed", e); }
}
