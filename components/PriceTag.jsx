"use client";

import { AnimatePresence, motion } from "motion/react";
import { money } from "@/lib/site";

// Selling price, with MRP struck through and % off when the admin sets an MRP.
export default function PriceTag({ variant, size = "md" }) {
  const big = size === "lg";
  const off = variant.mrp && variant.mrp > variant.price ? Math.round(((variant.mrp - variant.price) / variant.mrp) * 100) : 0;
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={`${variant.id}-${variant.price}-${variant.mrp}`}
        initial={{ y: 12, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -12, opacity: 0 }}
        className="inline-flex flex-wrap items-baseline gap-x-2"
      >
        <span className={`font-display font-extrabold ${big ? "text-5xl" : "text-3xl"}`}>{money(variant.price)}</span>
        {off > 0 && (
          <>
            <s className={`text-ink-2 ${big ? "text-xl" : "text-base"}`} aria-label={`MRP ${money(variant.mrp)}`}>{money(variant.mrp)}</s>
            <span className={`chip bg-leaf text-white ${big ? "" : "px-2 py-0.5 text-[0.7rem]"}`}>{off}% off</span>
          </>
        )}
      </motion.span>
    </AnimatePresence>
  );
}
