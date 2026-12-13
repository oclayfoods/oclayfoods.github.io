"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import PageHero from "../PageHero";
import { startPayment } from "@/lib/cashfree-client";
import { money, SITE } from "@/lib/site";
import { LockIcon, ShieldIcon, WhatsAppIcon, CheckIcon } from "../Icons";

const QUICK = [200, 500, 1000, 2000];
const SAVED = "oclay-customer-v1";

// /pay/ — direct payment link. Prefill with ?amount=560&note=Order%2012
export default function PayView() {
  const [f, setF] = useState({ amount: "", name: "", phone: "", email: "", note: "" });
  const [fixed, setFixed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(SAVED) || "{}") || {}; } catch {}
    const amount = (q.get("amount") || "").replace(/[^\d.]/g, "");
    setF({
      amount,
      name: q.get("name") || saved.name || "",
      phone: (q.get("phone") || saved.phone || "").replace(/\D/g, "").slice(-10),
      email: saved.email || "",
      note: (q.get("note") || "").slice(0, 180),
    });
    setFixed(Boolean(amount && q.get("lock") !== "0"));
  }, []);

  const set = (k) => (e) => setF((c) => ({ ...c, [k]: e.target.value }));
  const amt = Number(f.amount);

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");
    if (!e.currentTarget.reportValidity()) return;
    if (!(amt >= 1)) return setMsg("Enter the amount to pay.");
    setBusy(true);
    try { localStorage.setItem(SAVED, JSON.stringify({ ...(JSON.parse(localStorage.getItem(SAVED) || "{}") || {}), name: f.name, phone: f.phone, email: f.email })); } catch {}
    try {
      await startPayment("/api/pay-link", f);
    } catch (err) { setBusy(false); setMsg(err.message); }
  };

  return (
    <>
      <PageHero bg="#1C8C3C" te="నేరుగా చెల్లించండి" title="Pay OCLAY online" text="For orders placed on WhatsApp or phone. Pay securely with UPI, card or netbanking." crumbs={[{ label: "Pay online" }]} />
      <section className="container-x grid items-start gap-8 pt-2 lg:grid-cols-[1.1fr_0.9fr]">
        <motion.form onSubmit={submit} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="rounded-[30px] bg-white p-6 shadow-card ring-1 ring-black/5 md:p-8">
          <label className="block">
            <span className="field-label">Amount to pay</span>
            <span className={`flex items-center rounded-3xl border-2 px-5 transition focus-within:border-leaf focus-within:ring-4 focus-within:ring-leaf/15 ${fixed ? "border-leaf bg-mint" : "border-line bg-white"}`}>
              <span className="font-display text-4xl font-extrabold text-ink-2">₹</span>
              <input value={f.amount} onChange={(e) => setF((c) => ({ ...c, amount: e.target.value.replace(/[^\d.]/g, "") }))} readOnly={fixed} inputMode="decimal" required placeholder="0"
                className="h-20 w-full min-w-0 bg-transparent pl-2 font-display text-5xl font-extrabold outline-none" aria-label="Amount in rupees" />
            </span>
          </label>
          {fixed ? (
            <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-leaf"><CheckIcon className="size-4" /> Amount set by OCLAY for your order</p>
          ) : (
            <div className="mt-3 flex flex-wrap gap-2">
              {QUICK.map((q) => (
                <button key={q} type="button" onClick={() => setF((c) => ({ ...c, amount: String(q) }))} className={`rounded-full px-4 py-2 font-display font-bold transition ${amt === q ? "bg-leaf text-white" : "bg-haldi-soft hover:bg-haldi/60"}`}>{money(q)}</button>
              ))}
            </div>
          )}
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <label className="sm:col-span-2"><span className="field-label">Full name</span><input className="field-input" value={f.name} onChange={set("name")} required minLength={3} autoComplete="name" /></label>
            <label><span className="field-label">Mobile number</span><input className="field-input" value={f.phone} onChange={set("phone")} required type="tel" inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10} title="10-digit mobile number" autoComplete="tel-national" /></label>
            <label><span className="field-label">Email <span className="font-normal text-ink-2">(optional)</span></span><input className="field-input" value={f.email} onChange={set("email")} type="email" autoComplete="email" /></label>
            <label className="sm:col-span-2"><span className="field-label">Order details <span className="font-normal text-ink-2">(optional)</span></span><input className="field-input" value={f.note} onChange={set("note")} maxLength={180} placeholder="e.g. 2 chilli 200 g, 1 turmeric 100 g" /></label>
          </div>
          <AnimatePresence>{msg && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="alert" className="mt-5 rounded-2xl bg-red-50 p-4 font-semibold text-chilli-dark">{msg}</motion.p>}</AnimatePresence>
          <button type="submit" disabled={busy} className="btn btn-green mt-6 w-full disabled:opacity-60"><LockIcon className="size-5" /> {busy ? "Opening secure payment…" : amt >= 1 ? `Pay ${money(amt)}` : "Pay now"}</button>
        </motion.form>
        <aside className="grid gap-4">
          <div className="rounded-[28px] bg-haldi-soft p-6">
            <h2 className="text-2xl font-extrabold">How it works</h2>
            <ol className="mt-4 grid gap-3">
              {["Check the amount and enter your name and mobile", "Pay on Cashfree's secure page (UPI, card, netbanking)", "You get a confirmation with your order number"].map((t, i) => (
                <li key={t} className="flex gap-3"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-chilli font-display font-extrabold text-white">{i + 1}</span><span className="pt-0.5">{t}</span></li>
              ))}
            </ol>
          </div>
          <p className="flex items-start gap-3 rounded-[28px] bg-white p-5 text-ink-2 shadow-card ring-1 ring-black/5"><ShieldIcon className="mt-0.5 size-6 shrink-0 text-leaf" /> Payments go directly to {SITE.legalName} through Cashfree Payments. OCLAY never sees your card or UPI PIN.</p>
          <a href={SITE.whatsapp} target="_blank" rel="noopener" className="btn btn-outline text-ink"><WhatsAppIcon className="size-5" /> Questions? WhatsApp us</a>
        </aside>
      </section>
    </>
  );
}
