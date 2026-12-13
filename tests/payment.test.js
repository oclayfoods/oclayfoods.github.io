// Run: node --test tests/   (Node 20+). Tests the payment server code with a fake Razorpay.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHmac } from "node:crypto";
import { validateCustomer, priceItems, makeReceipt, buildNotes, hmacHex } from "../lib/order.js";

const catalog = JSON.parse(readFileSync(new URL("../data/products.json", import.meta.url)));
const goodCustomer = { name: "Ravi Kumar", phone: "+91 98480 22338", email: "", address: "Plot 12, Road 3", city: "Bachupally", district: "Medchal-Malkajgiri", state: "Telangana", pincode: "500090" };

test("prices come from catalog, not the browser", () => {
  const r = priceItems([{ id: "chilli-200", qty: 2, price: 1 }, { id: "turmeric-100", qty: 1 }], catalog);
  assert.equal(r.subtotal, 85 * 2 + 40);
  assert.equal(r.shipping, 49);
  assert.equal(r.total, 259);
});
test("free delivery at threshold", () => {
  const r = priceItems([{ id: "garam-200", qty: 5 }], catalog); // 550
  assert.equal(r.shipping, 0);
});
test("duplicate lines merge and cap", () => {
  const r = priceItems([{ id: "ggp-200", qty: 15 }, { id: "ggp-200", qty: 15 }], catalog);
  assert.equal(r.lines[0].qty, 20);
});
test("rejects bad items", () => {
  assert.throws(() => priceItems([], catalog), /empty/);
  assert.throws(() => priceItems([{ id: "x", qty: 1 }], catalog), /no longer available/);
  assert.throws(() => priceItems([{ id: "chilli-100", qty: 0 }], catalog), /Quantity/);
  assert.throws(() => priceItems([{ id: "chilli-100", qty: 1.5 }], catalog), /Quantity/);
});
test("customer validation", () => {
  const c = validateCustomer(goodCustomer, catalog);
  assert.equal(c.phone, "9848022338");
  assert.throws(() => validateCustomer({ ...goodCustomer, phone: "12345" }, catalog), /mobile/);
  assert.throws(() => validateCustomer({ ...goodCustomer, state: "Karnataka" }, catalog), /deliver only/);
  assert.throws(() => validateCustomer({ ...goodCustomer, pincode: "110001" }, catalog), /pincode/);
  assert.equal(validateCustomer({ ...goodCustomer, name: "<b>Ravi</b>" }, catalog).name, "b Ravi /b");
});
test("notes fit Razorpay limits", () => {
  const n = buildNotes(validateCustomer({ ...goodCustomer, address: "x".repeat(500) }, catalog), priceItems([{ id: "chilli-100", qty: 1 }], catalog));
  assert.ok(Object.keys(n).length <= 15);
  for (const v of Object.values(n)) assert.ok(v.length <= 256);
});
test("receipt format", () => assert.match(makeReceipt(new Date("2026-12-06T05:00:00Z"), () => 0.5), /^OC261206-[0-9A-Z]{5}$/));
test("hmac matches Node crypto (Razorpay signature)", async () => {
  const expect = createHmac("sha256", "secret").update("order_1|pay_1").digest("hex");
  assert.equal(await hmacHex("secret", "order_1|pay_1"), expect);
});

// ---- functions end to end with mocked Razorpay API ----
const fn = (file) => import(`../functions/api/${file}`);
const req = (body, headers = {}, method = "POST") => new Request("https://x/api", { method, body: method === "GET" ? undefined : typeof body === "string" ? body : JSON.stringify(body), headers });
const memKV = () => { const m = new Map(); return { m, get: async (k) => m.get(k) ?? null, put: async (k, v) => m.set(k, v) }; };

const cfEnv = { CASHFREE_APP_ID: "app_test", CASHFREE_SECRET_KEY: "cf_secret", CASHFREE_ENV: "sandbox" };
const cfMock = (capture) => async (url, init = {}) => {
  capture.calls = (capture.calls || []).concat([{ url, init, body: init.body ? JSON.parse(init.body) : null }]);
  if (init.method === "POST") { const b = JSON.parse(init.body); return Response.json({ order_id: b.order_id, payment_session_id: "session_abc", order_status: "ACTIVE" }); }
  return Response.json({ order_id: url.split("/").pop(), order_status: capture.status || "PAID", order_amount: 139 });
};

test("create-order: Cashfree gets server price, customer, return url and tags", async () => {
  const { onRequestPost } = await fn("create-order.js");
  const cap = {}; globalThis.fetch = cfMock(cap);
  const res = await onRequestPost({ request: new Request("https://oclay.co.in/api/create-order", { method: "POST", body: JSON.stringify({ items: [{ id: "chilli-100", qty: 2, price: 1 }], customer: goodCustomer }) }), env: cfEnv });
  const data = await res.json();
  assert.equal(res.status, 200);
  const c = cap.calls[0];
  assert.equal(c.url, "https://sandbox.cashfree.com/pg/orders");
  assert.equal(c.init.headers["x-client-id"], "app_test");
  assert.equal(c.init.headers["x-client-secret"], "cf_secret");
  assert.ok(c.init.headers["x-api-version"]);
  assert.equal(c.body.order_amount, 45 * 2 + 49);
  assert.equal(c.body.customer_details.customer_phone, "9848022338");
  assert.match(c.body.customer_details.customer_id, /^C\d{10}$/);
  assert.match(c.body.order_id, /^OC\d{6}-[0-9A-Z]{5}$/);
  assert.equal(c.body.order_meta.return_url, `https://oclay.co.in/order-status/?order_id=${c.body.order_id}`);
  assert.equal(c.body.order_meta.notify_url, "https://oclay.co.in/api/cashfree-webhook");
  assert.ok(Object.keys(c.body.order_tags).length <= 10);
  for (const v of Object.values(c.body.order_tags)) assert.ok(v.length >= 1 && v.length <= 255);
  assert.deepEqual([data.paymentSessionId, data.mode], ["session_abc", "sandbox"]);
});
test("production mode uses live Cashfree URL; http preview skips notify_url", async () => {
  const { onRequestPost } = await fn("create-order.js");
  const cap = {}; globalThis.fetch = cfMock(cap);
  await onRequestPost({ request: new Request("http://localhost:8788/api/create-order", { method: "POST", body: JSON.stringify({ items: [{ id: "chilli-100", qty: 1 }], customer: goodCustomer }) }), env: { ...cfEnv, CASHFREE_ENV: "production" } });
  assert.equal(cap.calls[0].url, "https://api.cashfree.com/pg/orders");
  assert.equal(cap.calls[0].body.order_meta.notify_url, undefined);
});
test("create-order without Cashfree keys explains", async () => {
  const { onRequestPost } = await fn("create-order.js");
  const res = await onRequestPost({ request: req({ items: [{ id: "chilli-100", qty: 1 }], customer: goodCustomer }), env: {} });
  assert.equal(res.status, 503);
  assert.match((await res.json()).error, /WhatsApp/);
});
test("direct pay link: validates and creates order for the amount", async () => {
  const { onRequestPost } = await fn("pay-link.js");
  const cap = {}; globalThis.fetch = cfMock(cap);
  const bad = await onRequestPost({ request: req({ amount: 0, name: "Ravi", phone: "9848022338" }), env: cfEnv });
  assert.equal(bad.status, 400);
  const bad2 = await onRequestPost({ request: req({ amount: 100, name: "Ravi", phone: "123" }), env: cfEnv });
  assert.equal(bad2.status, 400);
  const res = await onRequestPost({ request: req({ amount: "560.50", name: "Ravi Kumar", phone: "+91 98480 22338", note: "WhatsApp order 12 Dec" }), env: cfEnv });
  assert.equal(res.status, 200);
  const b = cap.calls[0].body;
  assert.equal(b.order_amount, 560.5);
  assert.match(b.order_id, /^OP\d{6}-[0-9A-Z]{5}$/);
  assert.equal(b.order_note, "WhatsApp order 12 Dec");
  assert.equal(b.order_tags.type, "direct payment");
});
test("order-status reads Cashfree and rejects bad ids", async () => {
  const { onRequestGet } = await fn("order-status.js");
  const cap = { status: "PAID" }; globalThis.fetch = cfMock(cap);
  const ok = await (await onRequestGet({ request: new Request("https://x/api/order-status?order_id=OC261212-ABCDE"), env: cfEnv })).json();
  assert.deepEqual([ok.status, ok.paid], ["PAID", true]);
  assert.equal(cap.calls[0].url, "https://sandbox.cashfree.com/pg/orders/OC261212-ABCDE");
  cap.status = "ACTIVE";
  const pending = await (await onRequestGet({ request: new Request("https://x/api/order-status?order_id=OP261212-ABCDE"), env: cfEnv })).json();
  assert.equal(pending.paid, false);
  const bad = await onRequestGet({ request: new Request("https://x/api/order-status?order_id=../../x"), env: cfEnv });
  assert.equal(bad.status, 400);
});
test("Cashfree webhook: real signature saves status, fake one is refused", async () => {
  const { onRequestPost } = await fn("cashfree-webhook.js");
  const kv = memKV();
  const body = JSON.stringify({ type: "PAYMENT_SUCCESS_WEBHOOK", data: { order: { order_id: "OC261212-ABCDE" }, payment: { cf_payment_id: 555, payment_status: "SUCCESS", payment_group: "upi" } } });
  const ts = "1765520000000";
  const sig = createHmac("sha256", "cf_secret").update(ts + body).digest("base64");
  let res = await onRequestPost({ request: req(body, { "x-webhook-timestamp": ts, "x-webhook-signature": sig }), env: { ...cfEnv, ORDERS: kv } });
  assert.equal(res.status, 200);
  const saved = JSON.parse(kv.m.get("order:OC261212-ABCDE"));
  assert.deepEqual([saved.status, saved.paymentId, saved.method], ["paid", "555", "upi"]);
  res = await onRequestPost({ request: req(body, { "x-webhook-timestamp": ts, "x-webhook-signature": "AAAA" }), env: { ...cfEnv, ORDERS: kv } });
  assert.equal(res.status, 401);
});

// ---- admin price manager ----
import { mergeCatalog, validateOverrides } from "../lib/pricing.js";
import { makeToken, verifyToken } from "../lib/admin-auth.js";

test("merge keeps defaults and applies overrides", () => {
  const m = mergeCatalog(catalog, { shipping: { freeAbove: 299 }, variants: { "chilli-100": { price: 50, mrp: 60, inStock: false } } });
  const v = m.products[0].variants[0];
  assert.deepEqual([v.price, v.mrp, v.inStock], [50, 60, false]);
  assert.equal(m.products[0].variants[1].price, 85);
  assert.equal(m.shipping.freeAbove, 299);
  assert.equal(m.shipping.charge, 49);
});
test("validation rejects bad prices", () => {
  assert.throws(() => validateOverrides(catalog, { variants: { "chilli-100": { price: 0 } } }), /price/);
  assert.throws(() => validateOverrides(catalog, { variants: { "chilli-100": { price: 50, mrp: 40 } } }), /MRP/);
  assert.throws(() => validateOverrides(catalog, { variants: { "fake-1": { price: 50 } } }), /Unknown/);
  assert.throws(() => validateOverrides(catalog, { variants: {}, shipping: { freeAbove: -1, charge: 10 } }), /Free delivery/);
  const ok = validateOverrides(catalog, { variants: { "chilli-100": { price: "55", mrp: "", inStock: true } }, shipping: { freeAbove: 399, charge: 40 } });
  assert.deepEqual(ok.variants["chilli-100"], { price: 55, mrp: null, inStock: true });
});
test("admin token expires and cannot be forged", async () => {
  const e = { ADMIN_PASSWORD: "secret123" };
  const t = await makeToken(e, 1000);
  assert.equal(await verifyToken(e, t, 2000), true);
  assert.equal(await verifyToken(e, t, 1000 + 13 * 3600e3), false);
  assert.equal(await verifyToken({ ADMIN_PASSWORD: "other" }, t, 2000), false);
  assert.equal(await verifyToken(e, t.replace(/^./, "x"), 2000), false);
});
test("admin flow: login, save, website and checkout use new price", async () => {
  const kv = memKV();
  const e = { ...cfEnv, ADMIN_PASSWORD: "secret123", PRICING: kv };
  const login = (await fn("admin/login.js")).onRequestPost;
  const prices = await fn("admin/prices.js");
  assert.equal((await login({ request: req({ password: "nope" }), env: e })).status, 401);
  const { token } = await (await login({ request: req({ password: "secret123" }), env: e })).json();
  assert.ok(token);
  const auth = { authorization: `Bearer ${token}` };
  assert.equal((await prices.onRequestGet({ request: req(null, {}, "GET"), env: e })).status, 401);
  const got = await (await prices.onRequestGet({ request: req(null, auth, "GET"), env: e })).json();
  assert.equal(got.catalog.products[0].variants[0].price, 45);
  const bad = await prices.onRequestPut({ request: req({ variants: { "chilli-100": { price: 50, mrp: 10 } } }, auth, "PUT"), env: e });
  assert.equal(bad.status, 400);
  const save = await prices.onRequestPut({ request: req({ variants: { "chilli-100": { price: 52, mrp: 60, inStock: true }, "ggp-200": { price: 60, inStock: false } }, shipping: { freeAbove: 399, charge: 39 } }, auth, "PUT"), env: e });
  assert.equal(save.status, 200);
  // public catalog shows it
  const pub = await (await (await fn("catalog.js")).onRequestGet({ env: e })).json();
  assert.deepEqual(pub.variants["chilli-100"], { price: 52, mrp: 60, inStock: true });
  assert.equal(pub.shipping.freeAbove, 399);
  // checkout charges the new price + new delivery charge
  let amount;
  globalThis.fetch = async (_u, init) => { const b = JSON.parse(init.body); amount = b.order_amount; return Response.json({ order_id: b.order_id, payment_session_id: "s" }); };
  const co = (await fn("create-order.js")).onRequestPost;
  assert.equal((await co({ request: req({ items: [{ id: "chilli-100", qty: 2 }], customer: goodCustomer }), env: e })).status, 200);
  assert.equal(amount, 52 * 2 + 39);
  // out of stock pack is refused
  const oos = await co({ request: req({ items: [{ id: "ggp-200", qty: 1 }], customer: goodCustomer }), env: e });
  assert.equal(oos.status, 400);
  assert.match((await oos.json()).error, /out of stock/);
});
test("admin login says when password is not set", async () => {
  const res = await (await fn("admin/login.js")).onRequestPost({ request: req({ password: "x" }), env: {} });
  assert.equal(res.status, 503);
});
