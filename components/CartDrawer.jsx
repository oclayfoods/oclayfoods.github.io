"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useCart } from "./CartProvider";
import { useContent } from "./ContentProvider";
import { money, img } from "@/lib/site";
import { CloseIcon, MinusIcon, PlusIcon, TruckIcon, CartIcon } from "./Icons";

export function QtyStepper({ value, onChange, size = "md" }) {
  const s = size === "sm" ? "h-9 text-sm" : "h-[50px]";
  const b = size === "sm" ? "w-9" : "w-12";
  return (
    <div className={`inline-flex items-center rounded-full border-2 border-line bg-white ${s}`}>
      <button type="button" className={`${b} grid h-full place-items-center rounded-full hover:bg-mint`} onClick={() => onChange(value - 1)} aria-label="Decrease quantity">
        <MinusIcon className="size-4" />
      </button>
      <output className="min-w-7 text-center font-bold" aria-live="polite">{value}</output>
      <button type="button" className={`${b} grid h-full place-items-center rounded-full hover:bg-mint`} onClick={() => onChange(value + 1)} aria-label="Increase quantity">
        <PlusIcon className="size-4" />
      </button>
    </div>
  );
}

export default function CartDrawer() {
  const { open, setOpen, totals, setQty } = useCart();
  const { packSrc } = useContent();
  const { lines, subtotal, shipping, total, freeAbove, outOfStock } = totals;
  const left = Math.max(0, freeAbove - subtotal);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, setOpen]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[70]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button className="absolute inset-0 bg-forest/55 backdrop-blur-[2px]" aria-label="Close cart" onClick={() => setOpen(false)} />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Your cart"
            className="absolute right-0 top-0 flex h-full w-full max-w-[440px] flex-col bg-white"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 34 }}
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="text-2xl font-bold">Your cart</h2>
              <button type="button" onClick={() => setOpen(false)} className="grid size-11 place-items-center rounded-full border-2 border-line" aria-label="Close cart">
                <CloseIcon />
              </button>
            </div>

            {lines.length === 0 ? (
              <div className="grid flex-1 place-content-center justify-items-center gap-4 p-8 text-center">
                <div className="grid size-20 place-items-center rounded-full bg-haldi-soft text-chilli"><CartIcon className="size-9" /></div>
                <p className="text-ink-2">Your cart is empty. Add a spice to get started.</p>
                <Link href="/products/" onClick={() => setOpen(false)} className="btn btn-red">Browse products</Link>
              </div>
            ) : (
              <>
                <div className="bg-mint px-5 py-3">
                  <p className="flex items-center gap-2 text-sm font-semibold text-forest">
                    <TruckIcon className="size-4" />
                    {left ? <>Add {money(left)} more for <b>free delivery</b></> : <>You get <b>free delivery</b></>}
                  </p>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-white">
                    <motion.div className="h-full rounded-full bg-leaf" animate={{ width: `${Math.min(100, (subtotal / freeAbove) * 100)}%` }} transition={{ type: "spring", stiffness: 120, damping: 20 }} />
                  </div>
                </div>
                <ul className="flex-1 overflow-y-auto px-5">
                  <AnimatePresence initial={false}>
                    {lines.map((l) => (
                      <motion.li
                        key={l.variant.id}
                        layout
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 40 }}
                        className="grid grid-cols-[72px_1fr_auto] items-center gap-4 border-b border-line py-4"
                      >
                        <img src={packSrc(l.product)} alt="" className="size-[72px] rounded-2xl object-cover" style={{ background: l.product.tint }} />
                        <div>
                          <p className="font-display text-lg font-bold leading-tight">{l.product.name}</p>
                          <p className="text-sm text-ink-2">{l.variant.label} · {money(l.variant.price)} each</p>
                          {l.variant.inStock === false && <p className="text-sm font-bold text-chilli">Out of stock. Please remove.</p>}
                          <div className="mt-2"><QtyStepper size="sm" value={l.qty} onChange={(q) => setQty(l.variant.id, q)} /></div>
                        </div>
                        <div className="grid justify-items-end gap-1">
                          <strong className="font-display text-lg">{money(l.amount)}</strong>
                          <button type="button" className="text-sm text-ink-2 underline" onClick={() => setQty(l.variant.id, 0)}>Remove</button>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
                <div className="grid gap-2 border-t border-line px-5 pb-5 pt-4">
                  <div className="flex justify-between"><span>Subtotal</span><span>{money(subtotal)}</span></div>
                  <div className="flex justify-between"><span>Delivery</span><span>{shipping ? money(shipping) : "Free"}</span></div>
                  <div className="flex justify-between font-display text-2xl font-bold"><span>Total</span><span>{money(total)}</span></div>
                  {outOfStock.length > 0 ? (
                    <p className="mt-2 rounded-2xl bg-red-50 p-3 text-center font-semibold text-chilli-dark">Remove out-of-stock items to continue</p>
                  ) : (
                    <Link href="/checkout/" onClick={() => setOpen(false)} className="btn btn-red mt-2 w-full">Checkout</Link>
                  )}
                </div>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
