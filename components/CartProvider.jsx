"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { catalog as baseCatalog } from "@/lib/site";
import { mergeCatalog } from "@/lib/pricing";
import { addTo, setQtyIn, totals as calcTotals, findVariant } from "@/lib/cart-math";

const KEY = "oclay-cart-v1";
const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState(null);
  // Live prices from the admin page (falls back to data/products.json, e.g. in `npm run dev`)
  const [catalog, setCatalog] = useState(baseCatalog);

  useEffect(() => {
    let alive = true;
    fetch("/api/catalog", { cache: "no-store" })
      .then((r) => (r.ok && (r.headers.get("content-type") || "").includes("json") ? r.json() : null))
      .then((live) => { if (alive && live && live.variants) setCatalog(mergeCatalog(baseCatalog, live)); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  // load saved cart once in the browser
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "[]");
      if (Array.isArray(saved)) setItems(saved.filter((i) => i && findVariant(baseCatalog, i.id) && i.qty > 0));
    } catch {}
    setReady(true);
    const onStorage = (e) => {
      if (e.key === KEY) { try { setItems(JSON.parse(e.newValue || "[]")); } catch {} }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {}
  }, [items, ready]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const add = useCallback((id, qty = 1, { silent = false } = {}) => {
    setItems((cur) => addTo(cur, id, qty));
    const hit = findVariant(baseCatalog, id);
    if (hit && !silent) setToast({ id: Date.now(), text: `${hit.product.name} ${hit.variant.label} added to cart` });
  }, []);
  const setQty = useCallback((id, qty) => setItems((cur) => setQtyIn(cur, id, qty)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(() => ({
    items, ready, open, setOpen, add, setQty, clear, toast, setToast, catalog,
    totals: calcTotals(catalog, items),
  }), [items, ready, open, add, setQty, clear, toast, catalog]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}

// Product with live prices / MRP / stock merged in.
export function useLiveProduct(product) {
  const { catalog } = useCart();
  return catalog.products.find((p) => p.slug === product.slug) || product;
}

export function useShipping() {
  return useCart().catalog.shipping;
}
