"use client";

import { motion } from "motion/react";
import { FlaskIcon, LeafIcon, ShieldIcon, TruckIcon } from "../Icons";
import { useShipping } from "../CartProvider";
import { useContent } from "../ContentProvider";

const items = (freeAbove) => [
  { icon: FlaskIcon, title: "Lab-tested", text: "Every batch, before packing", bg: "bg-chilli" },
  { icon: LeafIcon, title: "100% vegetarian", text: "No artificial colour", bg: "bg-leaf" },
  { icon: ShieldIcon, title: "Hygienic", text: "Cleaned, ground and sealed", bg: "bg-haldi text-ink" },
  { icon: TruckIcon, title: "Free delivery", text: `On orders above ₹${freeAbove}`, bg: "bg-forest" },
];

export default function TrustStrip() {
  const { freeAbove } = useShipping();
  const { isOn } = useContent();
  return (
    <div className={`container-x relative z-10 ${isOn("hero") ? "-mt-12" : "mt-8"}`}>
      <motion.ul
        className="grid grid-cols-2 gap-2 rounded-[28px] bg-white p-3 shadow-card ring-1 ring-black/5 md:grid-cols-4 md:p-4"
        initial="hide"
        whileInView="show"
        viewport={{ once: true }}
        variants={{ show: { transition: { staggerChildren: 0.08 } } }}
      >
        {items(freeAbove).map(({ icon: Icon, title, text, bg }) => (
          <motion.li
            key={title}
            variants={{ hide: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }}
            className="flex flex-col items-start gap-2 rounded-2xl p-3 transition hover:bg-mint sm:flex-row sm:items-center sm:gap-3"
          >
            <span className={`grid size-11 shrink-0 place-items-center rounded-2xl sm:size-12 text-white ${bg}`}><Icon className="size-6" /></span>
            <span>
              <span className="block font-display text-lg font-bold leading-tight">{title}</span>
              <span className="block text-sm leading-snug text-ink-2">{text}</span>
            </span>
          </motion.li>
        ))}
      </motion.ul>
    </div>
  );
}
