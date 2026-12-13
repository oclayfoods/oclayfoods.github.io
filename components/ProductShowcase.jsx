"use client";

import { useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { CATEGORIES, products } from "@/lib/site";
import ProductCard from "./ProductCard";

export default function ProductShowcase({ initial = "all" }) {
  const [cat, setCat] = useState(initial);
  const list = cat === "all" ? products : products.filter((p) => p.category === cat);

  return (
    <LayoutGroup>
      <div className="no-scrollbar -mx-5 mb-8 flex justify-start gap-2 overflow-x-auto px-5 md:justify-center" role="tablist" aria-label="Product categories">
        {CATEGORIES.map((c) => {
          const on = c.id === cat;
          return (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setCat(c.id)}
              className={`relative shrink-0 rounded-full px-5 py-2.5 font-display text-lg font-bold transition-colors ${on ? "text-white" : "bg-haldi-soft text-ink hover:bg-haldi/60"}`}
            >
              {on && <motion.span layoutId="cat-pill" className="absolute inset-0 rounded-full bg-chilli" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
              <span className="relative">{c.label}</span>
            </button>
          );
        })}
      </div>
      <motion.div layout className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {list.map((p) => <ProductCard key={p.slug} product={p} />)}
        </AnimatePresence>
      </motion.div>
    </LayoutGroup>
  );
}
