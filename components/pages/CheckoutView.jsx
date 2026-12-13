"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useCart } from "../CartProvider";
import { useContent } from "../ContentProvider";
import { money, img, SITE } from "@/lib/site";
import { DISTRICTS } from "@/lib/regions";
import { LockIcon, ShieldIcon, TruckIcon } from "../Icons";
import { startPayment } from "@/lib/cashfree-client";

const SAVED = "oclay-customer-v1";
const EMPTY = { name: "", phone: "", email: "", address: "", landmark: "", city: "", pincode: "", state: "", district: "" };

export default function CheckoutView() {
  const { items, totals, ready, catalog } = useCart();
  const { packSrc } = useContent();
  const [f, setF] = useState(EMPTY);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try { const s = JSON.parse(localStorage.getItem(SAVED) || "null"); if (s) setF({ ...EMPTY, ...s }); } catch {}
  }, []);

  const set = (k) => (e) => setF((cur) => ({ ...cur, [k]: e.target.value, ...(k === "state" ? { district: "" } : {}) }));
  const left = Math.max(0, catalog.shipping.freeAbove - totals.subtotal);

  const onSubmit = async (e) => {
    e.preventDefault();
    setMsg("");
    if (!e.currentTarget.reportValidity()) return;
    if (!items.length) return setMsg("Your cart is empty.");
    if (totals.outOfStock.length) return setMsg(`${totals.outOfStock.map((l) => `${l.product.name} ${l.variant.label}`).join(", ")} is out of stock. Remove it from your cart to continue.`);
    try { localStorage.setItem(SAVED, JSON.stringify(f)); } catch {}
    setBusy(true);
    try {
      // goes to Cashfree's payment page; after paying, the customer comes back to /order-status/
      await startPayment("/api/create-order", { items, customer: f });
    } catch (err) {
      setBusy(false);
      setMsg(err.message);
    }
  };

  const field = (k, label, props = {}) => (
    <label className={props.full ? "sm:col-span-2" : ""}>
      <span className="field-label">{label}{props.optional && <span className="font-normal text-ink-2"> (optional)</span>}</span>
      <input className="field-input" value={f[k]} onChange={set(k)} required={!props.optional} {...props.input} />
    </label>
  );

  return (
    <section className="container-x py-10 md:py-14">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-ink-2"><Link href="/" className="hover:text-ink">Home</Link> / <span className="text-ink">Checkout</span></nav>
      <div className="grid items-start gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <form onSubmit={onSubmit} className="order-2 rounded-[30px] bg-white p-6 shadow-card ring-1 ring-black/5 md:p-8 lg:order-1">
          <h1 className="text-4xl font-extrabold">Delivery details</h1>
          <p className="mt-1 text-ink-2">We deliver across Andhra Pradesh and Telangana.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {field("name", "Full name", { full: true, input: { autoComplete: "name", minLength: 3 } })}
            {field("phone", "Mobile number", { input: { type: "tel", inputMode: "numeric", pattern: "[6-9][0-9]{9}", maxLength: 10, autoComplete: "tel-national", placeholder: "10-digit number", title: "10-digit mobile number" } })}
            {field("email", "Email", { optional: true, input: { type: "email", autoComplete: "email" } })}
            {field("address", "House number and street", { full: true, input: { autoComplete: "street-address", minLength: 6 } })}
            {field("landmark", "Landmark", { full: true, optional: true })}
            {field("city", "City or town", { input: { autoComplete: "address-level2" } })}
            {field("pincode", "Pincode", { input: { inputMode: "numeric", pattern: "5[0-9]{5}", maxLength: 6, autoComplete: "postal-code", title: "6-digit AP or Telangana pincode" } })}
            <label><span className="field-label">State</span>
              <select className="field-input" value={f.state} onChange={set("state")} required>
                <option value="">Select state</option>
                {catalog.shipping.states.map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
            <label><span className="field-label">District</span>
              <select className="field-input" value={f.district} onChange={set("district")} required disabled={!f.state}>
                <option value="">Select district</option>
                {(DISTRICTS[f.state] || []).map((d) => <option key={d}>{d}</option>)}
              </select>
            </label>
          </div>
          <AnimatePresence>
            {msg && <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="alert" className="mt-5 rounded-2xl bg-red-50 p-4 font-semibold text-chilli-dark">{msg}</motion.p>}
          </AnimatePresence>
          <button type="submit" disabled={busy || !items.length} className="btn btn-red mt-6 w-full disabled:opacity-60">
            <LockIcon className="size-5" /> {busy ? "Opening secure payment…" : `Pay ${money(totals.total)}`}
          </button>
          <p className="mt-4 flex items-start gap-2 text-sm text-ink-2"><ShieldIcon className="mt-0.5 size-5 shrink-0 text-leaf" /> You will pay on Cashfree's secure page: UPI (PhonePe, Google Pay, Paytm), cards, netbanking or wallets. OCLAY never sees your card details.</p>
        </form>

        <aside className="order-1 rounded-[30px] bg-haldi-soft p-6 md:p-8 lg:sticky lg:top-28 lg:order-2" aria-label="Order summary">
          <h2 className="text-3xl font-extrabold">Your order</h2>
          {!ready ? <p className="mt-4 text-ink-2">Loading…</p> : totals.lines.length === 0 ? (
            <div className="mt-4"><p className="text-ink-2">Your cart is empty.</p><Link href="/products/" className="btn btn-red mt-4">Browse products</Link></div>
          ) : (
            <>
              <ul className="mt-4 grid gap-3">
                {totals.lines.map((l) => (
                  <li key={l.variant.id} className="flex items-center gap-3 rounded-2xl bg-white p-2.5">
                    <img src={packSrc(l.product)} alt="" className="size-14 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1"><p className="font-display font-bold leading-tight">{l.product.name}</p><p className="text-sm text-ink-2">{l.variant.label} × {l.qty}</p>{l.variant.inStock === false && <p className="text-sm font-bold text-chilli">Out of stock</p>}</div>
                    <strong className="font-display text-lg">{money(l.amount)}</strong>
                  </li>
                ))}
              </ul>
              <div className="mt-5 grid gap-2 border-t border-ink/10 pt-4">
                <div className="flex justify-between"><span>Subtotal</span><span>{money(totals.subtotal)}</span></div>
                <div className="flex justify-between"><span>Delivery</span><span>{totals.shipping ? money(totals.shipping) : "Free"}</span></div>
                {left > 0 && <p className="flex items-center gap-2 text-sm text-ink-2"><TruckIcon className="size-4" /> Add {money(left)} more for free delivery.</p>}
                <div className="mt-1 flex justify-between border-t border-dashed border-ink/20 pt-3 font-display text-3xl font-extrabold"><span>Total</span><span>{money(totals.total)}</span></div>
              </div>
            </>
          )}
        </aside>
      </div>
    </section>
  );
}
