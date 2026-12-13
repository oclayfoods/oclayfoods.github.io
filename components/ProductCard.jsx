"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useCart, useLiveProduct } from "./CartProvider";
import PriceTag from "./PriceTag";
import { useContent } from "./ContentProvider";
import { img } from "@/lib/site";
import { FlaskIcon, PlusIcon, MinusIcon, CartIcon } from "./Icons";
import { MAX_QTY } from "@/lib/cart-math";

export function VariantChips({ product, value, onChange, size = "sm", tone = "light" }) {
  if (product.variants.length < 2) {
    return <span className={`chip w-fit ${tone === "dark" ? "bg-white/15 text-white" : "bg-white text-ink ring-1 ring-line"}`}>{product.variants[0].label}</span>;
  }
  return (
    <div role="radiogroup" aria-label="Pack size" className="flex flex-wrap gap-1.5">
      {product.variants.map((v) => {
        const on = v.id === value;
        const oos = v.inStock === false;
        return (
          <button
            key={v.id}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={oos ? `${v.label}, out of stock` : v.label}
            onClick={() => onChange(v.id)}
            className={`relative rounded-full font-bold transition ${size === "lg" ? "px-5 py-2.5 text-base" : "px-3.5 py-1.5 text-sm"} ${on ? "text-white" : "bg-white text-ink ring-1 ring-line hover:ring-ink/30"} ${oos ? "line-through decoration-2 opacity-60" : ""}`}
          >
            {on && <motion.span layoutId={`chip-${product.slug}-${size}`} className="absolute inset-0 rounded-full" style={{ background: product.accent }} transition={{ type: "spring", stiffness: 400, damping: 30 }} />}
            <span className="relative">{v.label}</span>
          </button>
        );
      })}
    </div>
  );
}

// `ref` is forwarded so AnimatePresence popLayout can measure the card (React 19 passes ref as a prop).
export default function ProductCard({ product: baseProduct, featured = false, ref }) {
  const { add, items, setQty } = useCart();
  const product = useLiveProduct(baseProduct);
  const { packSrc } = useContent();
  const [variantId, setVariantId] = useState(baseProduct.variants[0].id);
  const [pops, setPops] = useState([]); // floating "+1" / "-1" bubbles
  const v = product.variants.find((x) => x.id === variantId) || product.variants[0];
  const oos = v.inStock === false;
  const inCart = items.find((i) => i.id === variantId)?.qty || 0;
  const productInCart = items.reduce((s, i) => (product.variants.some((x) => x.id === i.id) ? s + i.qty : s), 0);

  // gentle 3D tilt on the pack image
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rx = useSpring(useTransform(py, [-0.5, 0.5], [8, -8]), { stiffness: 200, damping: 18 });
  const ry = useSpring(useTransform(px, [-0.5, 0.5], [-10, 10]), { stiffness: 200, damping: 18 });

  const pop = (text) => {
    const id = Date.now() + Math.random();
    setPops((p) => [...p, { id, text }]);
    setTimeout(() => setPops((p) => p.filter((x) => x.id !== id)), 900);
  };
  const onAdd = () => {
    if (oos || inCart >= MAX_QTY) return;
    add(variantId, 1, { silent: inCart > 0 }); // toast only on first add; stepper shows the rest
    pop("+1");
  };
  const onMinus = () => {
    setQty(variantId, inCart - 1);
    pop("−1");
  };

  return (
    <motion.article
      ref={ref}
      layout
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ type: "spring", stiffness: 220, damping: 24 }}
      whileHover={{ y: -6 }}
      className="group relative flex flex-col overflow-hidden rounded-[30px] bg-white shadow-card ring-1 ring-black/5"
      style={{ "--accent": product.accent }}
    >
      <Link
        href={`/products/${product.slug}/`}
        className="relative block overflow-hidden p-4 pb-0"
        style={{ background: product.tint }}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          px.set((e.clientX - r.left) / r.width - 0.5);
          py.set((e.clientY - r.top) / r.height - 0.5);
        }}
        onPointerLeave={() => { px.set(0); py.set(0); }}
        aria-label={`${product.name} details`}
      >
        <span aria-hidden="true" className="absolute -right-10 -top-10 size-40 rounded-full opacity-25 transition-transform duration-500 group-hover:scale-125" style={{ background: product.accent }} />
        <motion.div style={{ rotateX: rx, rotateY: ry, transformPerspective: 800 }} className="relative">
          <img
            src={packSrc(product)}
            alt={`OCLAY ${product.name}`}
            width="800"
            height="800"
            loading="lazy"
            className="aspect-square w-full rounded-t-[22px] object-cover shadow-[0_20px_40px_-24px_rgb(0_0_0/0.5)] transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </motion.div>
        <AnimatePresence>
          {productInCart > 0 && (
            <motion.span
              key="incart"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              className="chip absolute right-6 top-6 text-white shadow-lg"
              style={{ background: product.accent }}
            >
              <CartIcon className="size-3.5" />
              <motion.span key={productInCart} initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{productInCart}</motion.span> in cart
            </motion.span>
          )}
        </AnimatePresence>
        {product.labReport && (
          <span className="chip absolute left-6 top-6 bg-white/95 text-leaf shadow"><FlaskIcon className="size-3.5" /> Lab report</span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <p className="font-display text-[0.95rem] font-semibold" style={{ color: product.accent }} lang="te">{product.te}</p>
          <h3 className={`font-extrabold leading-tight ${featured ? "text-3xl" : "text-2xl"}`}>
            <Link href={`/products/${product.slug}/`} className="hover:underline decoration-2 underline-offset-4">{product.name}</Link>
          </h3>
        </div>
        <VariantChips product={product} value={variantId} onChange={setVariantId} />
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-1">
          <PriceTag variant={v} />
          {oos ? (
            <span className="btn btn-sm cursor-not-allowed bg-line text-ink-2 hover:translate-y-0">Out of stock</span>
          ) : (
          <div className="relative">
            <AnimatePresence>
              {pops.map((p) => (
                <motion.span
                  key={p.id}
                  aria-hidden="true"
                  initial={{ y: 0, opacity: 0, scale: 0.6 }}
                  animate={{ y: -42, opacity: [0, 1, 1, 0], scale: 1.15 }}
                  transition={{ duration: 0.85, ease: "easeOut" }}
                  className="pointer-events-none absolute -top-2 left-1/2 z-10 -translate-x-1/2 rounded-full bg-haldi px-2.5 py-0.5 font-display text-base font-extrabold text-ink shadow-md"
                >
                  {p.text}
                </motion.span>
              ))}
            </AnimatePresence>
            <AnimatePresence mode="wait" initial={false}>
              {inCart > 0 ? (
                <motion.div
                  key="stepper"
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.7, opacity: 0 }}
                  className="flex items-center rounded-full text-white shadow-md"
                  style={{ background: product.accent }}
                >
                  <motion.button type="button" whileTap={{ scale: 0.8 }} onClick={onMinus} className="grid size-10 place-items-center rounded-full hover:bg-black/10" aria-label={`Remove one ${product.name} ${v.label}`}>
                    <MinusIcon className="size-[18px]" strokeWidth={3} />
                  </motion.button>
                  <span className="min-w-7 text-center font-display text-lg font-extrabold tabular-nums" aria-live="polite" aria-label={`${inCart} in cart`}>
                    <motion.span key={inCart} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="btn-label">{inCart}</motion.span>
                  </span>
                  <motion.button type="button" whileTap={{ scale: 0.8 }} onClick={onAdd} disabled={inCart >= MAX_QTY} className="grid size-10 place-items-center rounded-full hover:bg-black/10 disabled:opacity-40" aria-label={`Add one more ${product.name} ${v.label}`}>
                    <PlusIcon className="size-[18px]" strokeWidth={3} />
                  </motion.button>
                </motion.div>
              ) : (
                <motion.button
                  key="add"
                  type="button"
                  onClick={onAdd}
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.7, opacity: 0 }}
                  whileTap={{ scale: 0.92 }}
                  className="btn btn-sm gap-2 pl-1.5 pr-4 text-white"
                  style={{ background: product.accent }}
                  aria-label={`Add ${product.name} ${v.label} to cart`}
                >
                  <span className="grid size-[30px] shrink-0 place-items-center rounded-full bg-white shadow-sm" style={{ color: product.accent }}>
                    <PlusIcon className="size-[18px]" strokeWidth={3.2} />
                  </span>
                  <span className="btn-label">Add to cart</span>
                </motion.button>
              )}
            </AnimatePresence>
          </div>
          )}
        </div>
      </div>
    </motion.article>
  );
}
