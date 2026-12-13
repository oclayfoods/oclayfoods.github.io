// Live pricing: admin edits are stored as "overrides" on top of data/products.json.
// Shared by the website (browser), the admin page and the payment server.
//
// overrides = {
//   updatedAt: "2026-12-07T10:00:00.000Z",
//   shipping: { freeAbove: 499, charge: 49 },
//   variants: { "chilli-100": { price: 45, mrp: 50, inStock: true }, ... }
// }

export const MAX_PRICE = 100000;

export function mergeCatalog(base, overrides) {
  const o = overrides && typeof overrides === "object" ? overrides : {};
  const ov = o.variants && typeof o.variants === "object" ? o.variants : {};
  return {
    ...base,
    updatedAt: o.updatedAt || null,
    shipping: { ...base.shipping, ...(o.shipping || {}) },
    products: base.products.map((p) => ({
      ...p,
      variants: p.variants.map((v) => {
        const x = ov[v.id] || {};
        return {
          ...v,
          price: Number.isInteger(x.price) ? x.price : v.price,
          mrp: Number.isInteger(x.mrp) ? x.mrp : v.mrp ?? null,
          inStock: typeof x.inStock === "boolean" ? x.inStock : v.inStock ?? true,
        };
      }),
    })),
  };
}

export class PricingError extends Error {}

const toInt = (v, label, min, max) => {
  const n = Number(v);
  if (!Number.isInteger(n) || n < min || n > max) throw new PricingError(`${label} must be a whole number between ${min} and ${max}.`);
  return n;
};

// Cleans what the admin page sends. Throws PricingError with a readable message.
export function validateOverrides(base, input) {
  if (!input || typeof input !== "object") throw new PricingError("Nothing to save.");
  const ids = new Map();
  for (const p of base.products) for (const v of p.variants) ids.set(v.id, `${p.name} ${v.label}`);

  const variants = {};
  for (const [id, x] of Object.entries(input.variants || {})) {
    const label = ids.get(id);
    if (!label) throw new PricingError(`Unknown pack: ${id}`);
    const price = toInt(x?.price, `${label} price`, 1, MAX_PRICE);
    let mrp = null;
    if (x?.mrp !== null && x?.mrp !== undefined && x?.mrp !== "") {
      mrp = toInt(x.mrp, `${label} MRP`, 1, MAX_PRICE);
      if (mrp < price) throw new PricingError(`${label}: MRP cannot be less than the selling price.`);
    }
    variants[id] = { price, mrp, inStock: x?.inStock !== false };
  }
  const s = input.shipping || {};
  const shipping = {
    freeAbove: toInt(s.freeAbove ?? base.shipping.freeAbove, "Free delivery limit", 0, MAX_PRICE),
    charge: toInt(s.charge ?? base.shipping.charge, "Delivery charge", 0, 10000),
  };
  return { updatedAt: new Date().toISOString(), shipping, variants };
}

// Only what the public website needs.
export function publicCatalog(merged) {
  return {
    updatedAt: merged.updatedAt,
    shipping: merged.shipping,
    variants: Object.fromEntries(merged.products.flatMap((p) => p.variants.map((v) => [v.id, { price: v.price, mrp: v.mrp, inStock: v.inStock }]))),
  };
}
