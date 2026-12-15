"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useCart, useLiveProduct, useShipping } from "./CartProvider";
import PriceTag from "./PriceTag";
import { useContent } from "./ContentProvider";
import { VariantChips } from "./ProductCard";
import { QtyStepper } from "./CartDrawer";
import { money, img } from "@/lib/site";
import { MAX_QTY } from "@/lib/cart-math";
import { CheckIcon, DocIcon, FlaskIcon, TruckIcon, ShieldIcon, LeafIcon } from "./Icons";
import { Chilli, Leaf, Seeds } from "./Decor";
import { MediaBlock } from "./MediaShow";

const TABS = [
  { id: "about", label: "About" },
  { id: "details", label: "Ingredients and storage" },
  { id: "uses", label: "Use it in" },
];

export default function ProductDetail({ product }) {
  const p = useLiveProduct(product);
  const shipping = useShipping();
  const { packSrc, hasCustomPack, mediaFor } = useContent();
  const router = useRouter();
  const { add } = useCart();
  const [variantId, setVariantId] = useState(p.variants[0].id);
  const [qty, setQty] = useState(1);
  const [imgIdx, setImgIdx] = useState(0);
  const [tab, setTab] = useState("about");
  const [zoom, setZoom] = useState({ on: false, x: 50, y: 50 });
  const v = p.variants.find((x) => x.id === variantId) || p.variants[0];
  const oos = v.inStock === false;
  const gallery = mediaFor(`product.${p.slug}.gallery`, [
    { type: "image", src: hasCustomPack(p) ? packSrc(p) : img(p.images.pack, 1600), alt: `OCLAY ${p.name} packs` },
    { type: "image", src: img(p.images.hero, 1600), alt: `${p.name} in a bowl` },
    { type: "image", src: img(p.images.farm, 1600), alt: `How OCLAY ${p.name} is made` },
  ]);
  const madeMedia = mediaFor(`product.${p.slug}.made`, [{ type: "image", src: img(p.images.farm), alt: `How OCLAY ${p.name} is made` }]);
  const shown = gallery[Math.min(imgIdx, gallery.length - 1)];
  const clampQty = (n) => Math.max(1, Math.min(MAX_QTY, n));

  const buyNow = () => { if (oos) return; add(variantId, qty, { silent: true }); router.push("/checkout/"); };

  return (
    <>
      <section className="relative isolate overflow-hidden pb-16 pt-6 md:pb-24" style={{ background: `linear-gradient(180deg, ${p.tint} 0%, #ffffff 85%)` }}>
        <Chilli className="pointer-events-none absolute -left-8 top-40 -z-10 w-32 rotate-12 opacity-70" />
        <Leaf className="pointer-events-none absolute right-[4%] top-10 -z-10 w-14 -rotate-12" />
        <div className="container-x">
          <nav aria-label="Breadcrumb" className="mb-6 text-sm text-ink-2">
            <ol className="flex flex-wrap gap-2">
              <li><Link href="/" className="hover:text-ink">Home</Link></li>
              <li className="flex gap-2"><span aria-hidden="true">/</span><Link href="/products/" className="hover:text-ink">Products</Link></li>
              <li className="flex gap-2"><span aria-hidden="true">/</span><span aria-current="page" className="text-ink">{p.name}</span></li>
            </ol>
          </nav>

          <div className="grid items-start gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            {/* gallery */}
            <div className="lg:sticky lg:top-28">
              <div
                className={`relative aspect-square ${shown.type === "video" ? "" : "cursor-zoom-in"} overflow-hidden rounded-[36px] bg-white shadow-card ring-1 ring-black/5`}
                onPointerMove={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  setZoom({ on: true, x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
                }}
                onPointerLeave={() => setZoom((z) => ({ ...z, on: false }))}
              >
                <AnimatePresence mode="wait">
                  {shown.type === "video" ? (
                    <motion.video key={imgIdx} src={shown.src} className="size-full object-cover" muted autoPlay loop playsInline controls
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} aria-label={shown.alt || `${p.name} video`} />
                  ) : (
                  <motion.img
                    key={imgIdx}
                    src={shown.src}
                    alt={shown.alt || `OCLAY ${p.name}`}
                    className="size-full object-cover transition-transform duration-200"
                    style={{ transformOrigin: `${zoom.x}% ${zoom.y}%`, transform: zoom.on ? "scale(1.6)" : "scale(1)" }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  />
                  )}
                </AnimatePresence>
                {p.labReport && <span className="chip absolute left-5 top-5 bg-white text-leaf shadow"><FlaskIcon className="size-4" /> Lab-tested batch</span>}
              </div>
              {gallery.length > 1 && <div className="no-scrollbar mt-4 flex gap-3 overflow-x-auto pb-1">
                {gallery.map((g, i) => (
                  <button
                    key={g.src + i}
                    type="button"
                    onClick={() => setImgIdx(i)}
                    aria-label={`Show image ${i + 1}`}
                    aria-pressed={i === imgIdx}
                    className={`relative size-20 shrink-0 overflow-hidden rounded-2xl ring-2 transition md:size-24 ${i === imgIdx ? "ring-[var(--accent)] ring-offset-2" : "ring-transparent opacity-75 hover:opacity-100"}`}
                    style={{ "--accent": p.accent }}
                  >
                    {g.type === "video" ? (
                      <><video src={g.src} className="size-full object-cover" muted playsInline preload="metadata" /><span className="absolute inset-0 grid place-items-center text-2xl text-white drop-shadow">▶</span></>
                    ) : <img src={g.src} alt="" className="size-full object-cover" />}
                  </button>
                ))}
              </div>}
            </div>

            {/* buy box */}
            <div>
              <p className="eyebrow-te text-2xl" style={{ color: p.accent }} lang="te">{p.te}</p>
              <h1 className="text-[clamp(2.6rem,1.6rem+3.6vw,4.4rem)] font-extrabold leading-[1]">{p.name}</h1>
              <p className="mt-2 font-display text-xl font-bold text-ink-2">{p.tagline}</p>
              <p className="mt-4 text-lg text-ink-2">{p.lede}</p>

              <div className="mt-6 flex items-baseline gap-3">
                <PriceTag variant={v} size="lg" />
                <span className="text-sm text-ink-2">Inclusive of all taxes</span>
              </div>

              <div className="mt-6">
                <p className="mb-2 font-semibold">Pack size</p>
                <VariantChips product={p} value={variantId} onChange={setVariantId} size="lg" />
              </div>

              {oos && <p role="status" className="mt-5 rounded-2xl bg-red-50 p-3 font-semibold text-chilli-dark">{p.name} {v.label} is out of stock right now. {p.variants.some((x) => x.inStock !== false) ? "Choose another pack size or check back soon." : "Please check back soon."}</p>}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <QtyStepper value={qty} onChange={(n) => setQty(clampQty(n))} />
                <motion.button whileTap={{ scale: 0.95 }} type="button" onClick={() => add(variantId, qty)} disabled={oos} className="btn btn-outline min-w-0 flex-1 text-ink disabled:opacity-40 sm:flex-none">Add to cart</motion.button>
                <motion.button whileTap={{ scale: 0.95 }} type="button" onClick={buyNow} disabled={oos} className="btn btn-red w-full disabled:opacity-40 sm:w-auto">Buy now</motion.button>
              </div>

              <ul className="mt-6 grid gap-2 rounded-3xl bg-white p-4 shadow-card ring-1 ring-black/5 sm:grid-cols-2">
                <li className="flex items-center gap-2 text-[0.95rem]"><TruckIcon className="size-5 text-leaf" /> Free delivery above ₹{shipping.freeAbove}</li>
                <li className="flex items-center gap-2 text-[0.95rem]"><ShieldIcon className="size-5 text-leaf" /> Secure UPI, card, netbanking</li>
                {p.points.map((pt) => (
                  <li key={pt} className="flex items-center gap-2 text-[0.95rem]"><CheckIcon className="size-5" style={{ color: p.accent }} /> {pt}</li>
                ))}
              </ul>

              {p.labReport && (
                <a href={p.labReport} target="_blank" rel="noopener" className="group mt-5 flex items-center justify-between gap-4 rounded-3xl bg-haldi-soft p-4 transition hover:bg-haldi/50">
                  <span className="flex items-center gap-3">
                    <span className="grid size-12 place-items-center rounded-2xl bg-white text-chilli"><DocIcon className="size-6" /></span>
                    <span>
                      <span className="block font-display text-lg font-bold leading-tight">See the lab report</span>
                      <span className="block text-sm text-ink-2">Test results for this product (PDF)</span>
                    </span>
                  </span>
                  <span className="font-display font-bold text-chilli transition group-hover:translate-x-1">Open</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* tabs */}
      <section className="container-x pb-8">
        <div className="no-scrollbar flex gap-2 overflow-x-auto border-b border-line" role="tablist">
          {TABS.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={`relative shrink-0 px-4 pb-3 pt-2 font-display text-lg font-bold ${tab === t.id ? "text-ink" : "text-ink-2 hover:text-ink"}`}>
              {t.label}
              {tab === t.id && <motion.span layoutId="pd-tab" className="absolute inset-x-2 -bottom-px h-1 rounded-full" style={{ background: p.accent }} />}
            </button>
          ))}
        </div>
        <div className="grid items-center gap-10 py-10 md:grid-cols-2">
          <AnimatePresence mode="wait">
            <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
              {tab === "about" && (
                <>
                  <h2 className="text-3xl font-extrabold">From the farm to your kitchen</h2>
                  <p className="mt-3 text-lg text-ink-2">{p.farm}</p>
                </>
              )}
              {tab === "details" && (
                <dl className="grid grid-cols-[max-content_1fr] gap-x-8 gap-y-3 text-lg">
                  <dt className="text-ink-2">Ingredients</dt><dd className="font-semibold">{p.ingredients}</dd>
                  <dt className="text-ink-2">Pack sizes</dt><dd className="font-semibold">{p.variants.map((x) => x.label).join(", ")}</dd>
                  <dt className="text-ink-2">Shelf life</dt><dd className="font-semibold">12 months</dd>
                  <dt className="text-ink-2">Storage</dt><dd className="font-semibold">Store in a cool, dry place. Close the pack after use.</dd>
                  <dt className="text-ink-2">Diet</dt><dd className="flex items-center gap-2 font-semibold"><LeafIcon className="size-5 text-leaf" /> 100% vegetarian</dd>
                </dl>
              )}
              {tab === "uses" && (
                <ul className="flex flex-wrap gap-2">
                  {p.uses.map((u) => <li key={u} className="rounded-full px-4 py-2 font-display text-lg font-bold" style={{ background: p.tint }}>{u}</li>)}
                </ul>
              )}
            </motion.div>
          </AnimatePresence>
          <div className="relative">
            <MediaBlock items={madeMedia} alt={`How OCLAY ${p.name} is made`} className="rounded-[28px] shadow-card" />
            <Seeds className="pointer-events-none absolute -bottom-6 -left-6 w-20" />
          </div>
        </div>
      </section>

      {/* mobile sticky buy bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-line bg-white/95 px-4 py-3 pr-20 backdrop-blur md:hidden">
        <div className="min-w-0">
          <p className="truncate text-sm text-ink-2">{p.name} {v.label}</p>
          <p className="font-display text-2xl font-extrabold leading-none">{money(v.price)}</p>
        </div>
        <button type="button" onClick={() => add(variantId, qty)} disabled={oos} className="btn btn-red btn-sm ml-auto disabled:opacity-40">{oos ? "Out of stock" : "Add to cart"}</button>
      </div>
    </>
  );
}
