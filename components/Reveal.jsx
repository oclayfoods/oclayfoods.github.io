"use client";

import { motion } from "motion/react";

// Fades content up the first time it scrolls into view.
export default function Reveal({ children, delay = 0, y = 28, className = "", as = "div" }) {
  const M = motion[as] || motion.div;
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ type: "spring", stiffness: 120, damping: 20, delay }}
    >
      {children}
    </M>
  );
}

export function SectionTitle({ te, title, text, align = "center", light = false }) {
  return (
    <Reveal className={`${align === "center" ? "mx-auto text-center" : ""} max-w-2xl`}>
      {te && <p className={`eyebrow-te text-xl ${light ? "text-haldi" : "text-chilli"}`} lang="te">{te}</p>}
      <h2 className={`mt-1 text-[clamp(2.2rem,1.5rem+2.6vw,3.6rem)] font-extrabold ${light ? "text-white" : ""}`}>{title}</h2>
      {text && <p className={`mt-3 text-lg ${light ? "text-white/80" : "text-ink-2"}`}>{text}</p>}
    </Reveal>
  );
}
