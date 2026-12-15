"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import PageHero from "../PageHero";
import Reveal, { SectionTitle } from "../Reveal";
import { DISTRICTS } from "@/lib/regions";
import { img, SITE } from "@/lib/site";
import { useContent } from "../ContentProvider";
import { MediaBlock } from "../MediaShow";
import { CheckIcon, WhatsAppIcon, FlaskIcon, TruckIcon, UsersIcon, PlusIcon } from "../Icons";

const WEB3FORMS_KEY = "c022eb2d-ea0b-4ee9-a58d-aa0f71a23600";
const FAQS = [
  ["Who can become an OCLAY distributor?", "Distributors, wholesalers, retailers, supermarkets and other eligible business partners can apply."],
  ["Which locations do you serve?", "We are currently expanding across Andhra Pradesh and Telangana."],
  ["Do I need a GST number?", "A GST number helps us process your application faster, but you can apply without one and share it later."],
  ["How soon will I hear back?", "Our business team reviews every application and contacts you within 24 to 48 business hours."],
];

function Faq({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-[22px] bg-white shadow-card ring-1 ring-black/5">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center justify-between gap-4 p-5 text-left font-display text-lg font-bold">
        {q}
        <motion.span animate={{ rotate: open ? 45 : 0 }} className="grid size-9 shrink-0 place-items-center rounded-full bg-haldi-soft"><PlusIcon className="size-4" /></motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <p className="px-5 pb-5 text-ink-2">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function DistributorsView() {
  const { mediaFor } = useContent();
  const [state, setState] = useState("");
  const [status, setStatus] = useState({ kind: "", text: "" });
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.reportValidity()) return;
    setBusy(true);
    setStatus({ kind: "", text: "" });
    try {
      const r = await fetch("https://api.web3forms.com/submit", { method: "POST", headers: { Accept: "application/json" }, body: new FormData(form) });
      const d = await r.json();
      if (!d.success) throw new Error(d.message);
      form.reset();
      setState("");
      setStatus({ kind: "ok", text: "Application sent. Our team will contact you within 24 to 48 business hours." });
    } catch {
      setStatus({ kind: "error", text: `Could not send your application. Check your connection and try again, or WhatsApp us on ${SITE.phoneText}.` });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHero te="మాతో కలిసి ఎదగండి" title="Grow your business with OCLAY" text="Join our distribution network across Andhra Pradesh and Telangana. Lab-tested spices that are easy to sell and easy to trust." crumbs={[{ label: "Distributors" }]}>
        <div className="mt-7 flex flex-wrap gap-3">
          <a href="#apply" className="btn btn-white">Apply now</a>
          <a href={SITE.whatsapp} target="_blank" rel="noopener" className="btn btn-outline text-white"><WhatsAppIcon className="size-5" /> Talk on WhatsApp</a>
        </div>
      </PageHero>

      <section className="container-x pt-4">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { icon: FlaskIcon, t: "Products customers trust", d: "Lab-tested spices with QR reports on every pack.", bg: "bg-chilli" },
            { icon: TruckIcon, t: "Reliable supply", d: "Consistent stock and timely delivery to your store.", bg: "bg-leaf" },
            { icon: UsersIcon, t: "Dealer support", d: "A dedicated contact for pricing, orders and promotions.", bg: "bg-haldi text-ink" },
          ].map(({ icon: Icon, t, d, bg }, i) => (
            <Reveal key={t} delay={i * 0.08} className="rounded-[28px] bg-white p-6 shadow-card ring-1 ring-black/5">
              <span className={`grid size-14 place-items-center rounded-2xl text-white ${bg}`}><Icon className="size-7" /></span>
              <h2 className="mt-4 text-2xl font-extrabold">{t}</h2>
              <p className="mt-1 text-ink-2">{d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="apply" className="container-x grid scroll-mt-28 items-start gap-10 pt-20 lg:grid-cols-[0.85fr_1.15fr]">
        <Reveal>
          <SectionTitle align="left" te="దరఖాస్తు" title="Distributor application" text="Tell us about your business. We reply within 24 to 48 business hours." />
          <MediaBlock items={mediaFor("distributors.banner", [{ type: "image", src: img("distribution/distributor-banner", 1600), alt: "OCLAY distribution partner" }])} alt="OCLAY distribution partner" className="mt-8 rounded-[28px] shadow-card" />
        </Reveal>
        <Reveal delay={0.1}>
          <form onSubmit={onSubmit} className="rounded-[30px] bg-white p-6 shadow-card ring-1 ring-black/5 md:p-8">
            <input type="hidden" name="access_key" value={WEB3FORMS_KEY} />
            <input type="hidden" name="subject" value="New OCLAY Distributor Application" />
            <input type="hidden" name="from_name" value="OCLAY Website" />
            <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" />
            <div className="grid gap-4 sm:grid-cols-2">
              <label><span className="field-label">Full name</span><input className="field-input" name="Full Name" required autoComplete="name" /></label>
              <label><span className="field-label">Company or firm name</span><input className="field-input" name="Company Name" required autoComplete="organization" /></label>
              <label><span className="field-label">Mobile number</span><input className="field-input" name="Mobile Number" type="tel" inputMode="numeric" required pattern="[6-9][0-9]{9}" maxLength={10} title="10-digit mobile number" /></label>
              <label><span className="field-label">Email <span className="font-normal text-ink-2">(optional)</span></span><input className="field-input" name="Email Address" type="email" /></label>
              <label><span className="field-label">GST number <span className="font-normal text-ink-2">(optional)</span></span><input className="field-input uppercase" name="GST Number" maxLength={15} /></label>
              <label><span className="field-label">Business type</span>
                <select className="field-input" name="Business Type" required defaultValue="">
                  <option value="" disabled>Select type</option>
                  {["Distributor", "Wholesaler", "Retailer", "Supermarket", "Other"].map((t) => <option key={t}>{t}</option>)}
                </select>
              </label>
              <label><span className="field-label">State</span>
                <select className="field-input" name="State" required value={state} onChange={(e) => setState(e.target.value)}>
                  <option value="" disabled>Select state</option>
                  {Object.keys(DISTRICTS).map((s) => <option key={s}>{s}</option>)}
                </select>
              </label>
              <label><span className="field-label">District</span>
                <select className="field-input" name="District" required disabled={!state} defaultValue="" key={state}>
                  <option value="" disabled>Select district</option>
                  {(DISTRICTS[state] || []).map((d) => <option key={d}>{d}</option>)}
                </select>
              </label>
              <label className="sm:col-span-2"><span className="field-label">About your business</span><textarea className="field-input min-h-28" name="Business Details" placeholder="Area you cover, current brands, number of shops" /></label>
            </div>
            <AnimatePresence>
              {status.text && (
                <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="status" className={`mt-4 flex items-start gap-2 rounded-2xl p-4 font-semibold ${status.kind === "ok" ? "bg-mint text-forest" : "bg-red-50 text-chilli-dark"}`}>
                  {status.kind === "ok" && <CheckIcon className="mt-0.5 size-5 shrink-0" />}{status.text}
                </motion.p>
              )}
            </AnimatePresence>
            <button type="submit" disabled={busy} className="btn btn-red mt-6 w-full disabled:opacity-60">{busy ? "Sending…" : "Send application"}</button>
          </form>
        </Reveal>
      </section>

      <section className="container-x pt-20">
        <SectionTitle te="సందేహాలు" title="Questions distributors ask" />
        <div className="mx-auto mt-8 grid max-w-3xl gap-3">
          {FAQS.map(([q, a]) => <Faq key={q} q={q} a={a} />)}
        </div>
      </section>
    </>
  );
}
