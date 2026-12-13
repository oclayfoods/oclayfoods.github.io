"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { saveFeedback } from "@/lib/firebase";
import { products } from "@/lib/site";
import { useContent } from "../ContentProvider";

const QUESTIONS = {
  "Chilli Powder": ["Aroma", "Taste", "Colour", "Worth for Money"],
  "Turmeric Powder": ["Aroma", "Purity", "Worth for Money"],
  "Coriander Powder": ["Aroma", "Taste", "Worth for Money"],
};
const DEFAULT_Q = ["Aroma", "Taste", "Worth for Money"];

function Stars({ value, onChange, label }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <motion.button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
          whileTap={{ scale: 0.8 }}
          whileHover={{ scale: 1.15 }}
          onClick={() => onChange(n)}
          className={`text-4xl leading-none transition-colors ${n <= value ? "text-haldi" : "text-line"}`}
        >
          ★
        </motion.button>
      ))}
    </div>
  );
}

export default function FeedbackView() {
  const router = useRouter();
  const { packSrc } = useContent();
  const [product, setProduct] = useState("Chilli Powder");
  const [ratings, setRatings] = useState({});
  const [text, setText] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("product");
    if (p) setProduct(p.slice(0, 60));
  }, []);

  const qs = QUESTIONS[product] || DEFAULT_Q;
  const match = products.find((p) => p.name === product);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (qs.some((q) => !ratings[q])) return setMsg("Give a star rating for each question.");
    setBusy(true);
    setMsg("");
    try {
      await saveFeedback({ product, ratings: Object.fromEntries(qs.map((q) => [q, ratings[q]])), feedback: text.trim() });
      router.push("/thank-you/");
    } catch (err) {
      console.error(err);
      setBusy(false);
      setMsg("Could not send your feedback. Check your connection and try again.");
    }
  };

  return (
    <section className="container-x py-12 md:py-20">
      <motion.form onSubmit={onSubmit} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-xl rounded-[34px] bg-white p-6 shadow-card ring-1 ring-black/5 md:p-10">
        <div className="flex items-center gap-4">
          {match && <img src={packSrc(match)} alt="" className="size-20 rounded-2xl object-cover" />}
          <div>
            <p className="eyebrow-te text-lg text-chilli" lang="te">మీ అభిప్రాయం</p>
            <h1 className="text-3xl font-extrabold leading-tight md:text-4xl">How was your {product}?</h1>
          </div>
        </div>
        <p className="mt-3 text-ink-2">Your rating helps us make every batch better.</p>
        <div className="mt-6 grid gap-5">
          {qs.map((q) => (
            <div key={q} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-haldi-soft/60 px-4 py-3">
              <span className="font-display text-xl font-bold">{q}</span>
              <Stars label={q} value={ratings[q] || 0} onChange={(n) => setRatings((r) => ({ ...r, [q]: n }))} />
            </div>
          ))}
        </div>
        <label className="mt-6 block">
          <span className="field-label">Tell us more <span className="font-normal text-ink-2">(optional)</span></span>
          <textarea className="field-input min-h-28" value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} placeholder="What did you like? What can we do better?" />
        </label>
        {msg && <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-4 font-semibold text-chilli-dark">{msg}</p>}
        <button type="submit" disabled={busy} className="btn btn-red mt-6 w-full disabled:opacity-60">{busy ? "Sending…" : "Send feedback"}</button>
      </motion.form>
    </section>
  );
}
