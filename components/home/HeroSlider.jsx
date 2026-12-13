"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform, useReducedMotion } from "motion/react";
import { getProduct, fromPrice, img } from "@/lib/site";
import { useCart } from "../CartProvider";
import { useContent } from "../ContentProvider";
import { Chilli, Leaf, Seeds, StarAnise, Turmeric } from "../Decor";
import { ArrowLeft, ArrowRight, FlaskIcon, LeafIcon } from "../Icons";

// One slide per hero product. bg = slide background, dark = use dark text.
const SLIDES = [
  { slug: "chilli-powder", bg: "#D92D20", glow: "#FF7A5C", dark: false, decor: ["chilli", "chilli", "leaf", "seeds"] },
  { slug: "turmeric-powder", bg: "#FFB703", glow: "#FFE08A", dark: true, decor: ["turmeric", "leaf", "turmeric", "seeds"] },
  { slug: "coriander-powder", bg: "#2F8F3A", glow: "#8BD96F", dark: false, decor: ["seeds", "leaf", "leaf", "seeds"] },
  { slug: "garam-masala", bg: "#7A2E0E", glow: "#D9772B", dark: false, decor: ["anise", "chilli", "anise", "leaf"] },
];

const DECOR_POS = [
  { cls: "left-[-4%] top-[8%] w-28 md:w-36", depth: 30, r: "-18deg" },
  { cls: "right-[-2%] top-[2%] w-20 md:w-28", depth: -24, r: "24deg" },
  { cls: "left-[2%] bottom-[6%] w-16 md:w-20", depth: 18, r: "-30deg" },
  { cls: "right-[4%] bottom-[10%] w-20 md:w-24", depth: -36, r: "12deg" },
];

function DecorPiece({ kind, pos, mx, my, i }) {
  const x = useTransform(mx, (v) => v * pos.depth);
  const y = useTransform(my, (v) => v * pos.depth);
  const C = { chilli: Chilli, leaf: Leaf, seeds: Seeds, anise: StarAnise, turmeric: Turmeric }[kind];
  return (
    <motion.div
      className={`pointer-events-none absolute ${pos.cls}`}
      style={{ x, y }}
      initial={{ opacity: 0, scale: 0.4, rotate: -40 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      exit={{ opacity: 0, scale: 0.4 }}
      transition={{ type: "spring", stiffness: 160, damping: 14, delay: 0.25 + i * 0.08 }}
    >
      <div className="animate-float drop-shadow-[0_12px_14px_rgb(0_0_0/0.25)]" style={{ "--r": pos.r, animationDelay: `${i * -1.4}s` }}>
        <C className="h-auto w-full" />
      </div>
    </motion.div>
  );
}

export default function HeroSlider() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const DURATION = 6000;
  const s = SLIDES[index];
  const { catalog } = useCart();
  const { packSrc, hasCustomPack } = useContent();
  const p = catalog.products.find((x) => x.slug === s.slug) || getProduct(s.slug);

  const mxRaw = useMotionValue(0);
  const myRaw = useMotionValue(0);
  const mx = useSpring(mxRaw, { stiffness: 80, damping: 18 });
  const my = useSpring(myRaw, { stiffness: 80, damping: 18 });
  const tiltY = useTransform(mx, (v) => v * 8);
  const tiltX = useTransform(my, (v) => v * -8);

  const go = useCallback((n) => setIndex((n + SLIDES.length) % SLIDES.length), []);

  useEffect(() => {
    if (paused || reduce) return;
    const t = setTimeout(() => go(index + 1), DURATION);
    return () => clearTimeout(t);
  }, [index, paused, reduce, go]);

  const sectionRef = useRef(null);
  const onMove = (e) => {
    const r = sectionRef.current?.getBoundingClientRect();
    if (!r) return;
    mxRaw.set((e.clientX - r.left) / r.width - 0.5);
    myRaw.set((e.clientY - r.top) / r.height - 0.5);
  };

  const fg = s.dark ? "text-ink" : "text-white";
  const sub = s.dark ? "text-ink/75" : "text-white/85";

  return (
    <motion.section
      ref={sectionRef}
      aria-roledescription="carousel"
      aria-label="Featured OCLAY spices"
      className="relative isolate overflow-hidden"
      animate={{ backgroundColor: s.bg }}
      transition={{ duration: 0.7, ease: "easeInOut" }}
      onPointerMove={onMove}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => { setPaused(false); mxRaw.set(0); myRaw.set(0); }}
    >
      <h1 className="sr-only">OCLAY Foods: lab-tested spices and masalas from Hyderabad</h1>

      {/* soft glow + pattern */}
      <motion.div
        aria-hidden="true"
        className="absolute -right-[10%] top-1/2 -z-10 size-[80vmax] -translate-y-1/2 rounded-full opacity-60 blur-3xl md:size-[60vmax]"
        animate={{ backgroundColor: s.glow }}
        transition={{ duration: 0.7 }}
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 opacity-[0.12] [background-image:radial-gradient(circle_at_center,white_1.5px,transparent_1.6px)] [background-size:26px_26px]" />

      <motion.div
        className="container-x grid min-h-[min(86svh,760px)] items-center gap-6 pb-20 pt-8 md:grid-cols-[1.05fr_0.95fr] md:gap-10 md:pb-24 md:pt-12"
        drag={reduce ? false : "x"}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.12}
        onDragEnd={(_, info) => {
          if (info.offset.x < -70) go(index + 1);
          else if (info.offset.x > 70) go(index - 1);
        }}
      >
        {/* text */}
        <div className={`${fg} order-2 md:order-1`}>
          <AnimatePresence mode="wait">
            <motion.div
              key={s.slug}
              initial="hide"
              animate="show"
              exit="exit"
              variants={{ show: { transition: { staggerChildren: 0.08 } }, exit: { transition: { staggerChildren: 0.03 } } }}
            >
              <motion.div variants={item} className="flex flex-wrap gap-2">
                <span className={`chip ${s.dark ? "bg-ink text-haldi" : "bg-white/15 text-white ring-1 ring-white/30"}`}><FlaskIcon className="size-4" /> Lab-tested batch</span>
                <span className={`chip ${s.dark ? "bg-white/70 text-ink" : "bg-white text-ink"}`}><LeafIcon className="size-4" /> No artificial colour</span>
              </motion.div>
              <motion.p variants={item} className={`mt-5 font-display text-2xl font-bold md:text-3xl ${s.dark ? "text-chilli-dark" : "text-haldi"}`} lang="te">
                {p.teLine}
              </motion.p>
              <motion.h2 variants={item} className="mt-1 text-[clamp(2.7rem,1.6rem+5vw,5.6rem)] font-extrabold leading-[0.98]">
                {p.tagline}
              </motion.h2>
              <motion.p variants={item} className={`mt-5 max-w-[46ch] text-lg md:text-xl ${sub}`}>
                OCLAY {p.name}. {p.lede}
              </motion.p>
              <motion.div variants={item} className="mt-8 flex flex-wrap items-center gap-3">
                <Link href={`/products/${p.slug}/`} className={`btn ${s.dark ? "btn-red" : "btn-white"}`}>Shop {p.name}</Link>
                <Link href="/products/" className={`btn btn-outline ${s.dark ? "text-ink" : "text-white"}`}>All products</Link>
              </motion.div>
            </motion.div>
          </AnimatePresence>
      {/* slide controls */}
          <div className="mt-10 flex items-center gap-3">
          <button type="button" onClick={() => go(index - 1)} aria-label="Previous slide" className={`grid size-11 place-items-center rounded-full ${s.dark ? "bg-ink text-white" : "bg-white text-ink"} shadow-lg transition hover:scale-105`}>
            <ArrowLeft />
          </button>
          <div className="flex gap-2" role="tablist" aria-label="Choose slide">
            {SLIDES.map((sl, i) => (
              <button
                key={sl.slug}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={getProduct(sl.slug).name}
                onClick={() => go(i)}
                className={`relative h-2.5 overflow-hidden rounded-full transition-all ${i === index ? "w-14" : "w-2.5"} ${s.dark ? "bg-ink/25" : "bg-white/40"}`}
              >
                {i === index && (
                  <motion.span
                    key={`${index}-${paused}`}
                    className={`absolute inset-y-0 left-0 ${s.dark ? "bg-ink" : "bg-white"}`}
                    initial={{ width: paused || reduce ? "100%" : "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: paused || reduce ? 0 : DURATION / 1000, ease: "linear" }}
                  />
                )}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => go(index + 1)} aria-label="Next slide" className={`grid size-11 place-items-center rounded-full ${s.dark ? "bg-ink text-white" : "bg-white text-ink"} shadow-lg transition hover:scale-105`}>
            <ArrowRight />
          </button>
        </div>
        </div>

        {/* visual */}
        <div className="relative order-1 mx-auto aspect-square w-[min(84vw,520px)] md:order-2">
          <div aria-hidden="true" className={`absolute inset-[4%] rounded-full border-[3px] border-dashed ${s.dark ? "border-ink/25" : "border-white/35"} animate-spin-slow`} />
          <AnimatePresence mode="popLayout">
            <motion.div
              key={s.slug}
              className="absolute inset-[13%]"
              style={{ rotateX: tiltX, rotateY: tiltY, transformPerspective: 900 }}
              initial={{ opacity: 0, scale: 0.6, rotate: -12, y: 40 }}
              animate={{ opacity: 1, scale: 1, rotate: -4, y: 0 }}
              exit={{ opacity: 0, scale: 0.7, rotate: 10, y: -30 }}
              transition={{ type: "spring", stiffness: 140, damping: 16 }}
            >
              <div className="size-full overflow-hidden rounded-[38px] bg-white shadow-pack ring-8 ring-white/70">
                <img src={packSrc(p, 800)} srcSet={hasCustomPack(p) ? undefined : `${img(p.images.pack, 800)} 800w, ${img(p.images.pack, 1600)} 1600w`} sizes="(max-width: 768px) 70vw, 400px" alt={`OCLAY ${p.name} packs`} className="size-full object-cover" fetchPriority={index === 0 ? "high" : "auto"} />
              </div>
              <motion.div
                className="absolute -right-4 -top-4 grid size-24 rotate-12 place-content-center rounded-full bg-haldi text-center text-ink shadow-xl md:size-28"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 12, delay: 0.35 }}
              >
                <span className="text-xs font-bold uppercase leading-none">From</span>
                <span className="font-display text-3xl font-extrabold leading-none md:text-4xl">₹{fromPrice(p)}</span>
              </motion.div>
            </motion.div>
          </AnimatePresence>
          <AnimatePresence>
            {s.decor.map((k, i) => (
              <DecorPiece key={`${s.slug}-${i}`} kind={k} pos={DECOR_POS[i]} mx={mx} my={my} i={i} />
            ))}
          </AnimatePresence>
        </div>
      </motion.div>

    </motion.section>
  );
}

const item = {
  hide: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 180, damping: 20 } },
  exit: { opacity: 0, y: -16, transition: { duration: 0.18 } },
};
