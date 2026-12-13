// Pure cart maths, shared by the cart drawer and checkout. Server re-checks everything.
export const MAX_QTY = 20;

export function findVariant(catalog, id) {
  for (const product of catalog.products) {
    const variant = product.variants.find((v) => v.id === id);
    if (variant) return { product, variant };
  }
  return null;
}

export function totals(catalog, items) {
  const lines = items
    .map((i) => {
      const hit = findVariant(catalog, i.id);
      return hit ? { ...hit, qty: i.qty, amount: hit.variant.price * i.qty } : null;
    })
    .filter(Boolean);
  const subtotal = lines.reduce((s, l) => s + l.amount, 0);
  const { freeAbove, charge } = catalog.shipping;
  const shipping = subtotal === 0 || subtotal >= freeAbove ? 0 : charge;
  const outOfStock = lines.filter((l) => l.variant.inStock === false);
  return { lines, subtotal, shipping, total: subtotal + shipping, count: lines.reduce((s, l) => s + l.qty, 0), freeAbove, outOfStock };
}

export function addTo(items, id, qty = 1) {
  const hit = items.find((i) => i.id === id);
  if (hit) return items.map((i) => (i.id === id ? { ...i, qty: Math.min(MAX_QTY, i.qty + qty) } : i));
  return [...items, { id, qty: Math.min(MAX_QTY, qty) }];
}

export function setQtyIn(items, id, qty) {
  if (qty <= 0) return items.filter((i) => i.id !== id);
  return items.map((i) => (i.id === id ? { ...i, qty: Math.min(MAX_QTY, qty) } : i));
}
