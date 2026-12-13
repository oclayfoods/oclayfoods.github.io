"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { useContent } from "../ContentProvider";
import { toSrc, recipeHref } from "@/lib/content";
import { products, getProduct, img, SITE } from "@/lib/site";
import Reveal, { SectionTitle } from "../Reveal";
import { Chilli, Leaf, Seeds, StarAnise, Squiggle, Turmeric } from "../Decor";
import { CheckIcon, ClockIcon, DocIcon, QrIcon, UsersIcon, WhatsAppIcon, ArrowRight } from "../Icons";

/* ---------- Big banner: owner's photos / GIFs / videos (admin → Banners & sections) ---------- */
function BannerLink({ href, children }) {
  if (!href) return children;
  if (href.startsWith("/")) return <Link href={href} className="block">{children}</Link>;
  return <a href={href} target="_blank" rel="noopener" className="block">{children}</a>;
}

export function BrandBanner() {
  const { banners } = useContent();
  const n = banners.length;
  const [i, setI] = useState(0);
  const [mobile, setMobile] = useState(false);
  const cur = banners[Math.min(i, Math.max(0, n - 1))];

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 700px)");
    const f = () => setMobile(mq.matches);
    f(); mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);
  useEffect(() => { if (i >= n) setI(0); }, [i, n]);
  // photos/GIFs change every 6 s; a video moves on when it ends
  useEffect(() => {
    if (n < 2 || !cur || cur.type === "video") return;
    const t = setTimeout(() => setI((x) => (x + 1) % n), 6000);
    return () => clearTimeout(t);
  }, [i, n, cur]);

  if (!cur) return null;
  const src = mobile && cur.mobileSrc ? cur.mobileSrc : cur.src;
  const next = () => setI((x) => (x + 1) % n);

  return (
    <section className="container-x py-16 md:py-24" aria-roledescription={n > 1 ? "carousel" : undefined} aria-label="OCLAY banners">
      <div className="relative overflow-hidden rounded-[34px] bg-haldi-soft shadow-card">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={cur.id + src} initial={{ opacity: 0, scale: 1.03 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
            <BannerLink href={cur.link}>
              {cur.type === "video" ? (
                <video key={src} src={src} className="block w-full" autoPlay muted playsInline loop={n < 2} onEnded={n > 1 ? next : undefined} preload="metadata" aria-label={cur.alt || "OCLAY video"} />
              ) : (
                <img src={src} alt={cur.alt || "OCLAY banner"} className="block w-full" loading="lazy" />
              )}
            </BannerLink>
          </motion.div>
        </AnimatePresence>
        {n > 1 && (
          <div className="absolute inset-x-0 bottom-4 flex items-center justify-center gap-2">
            {banners.map((b, k) => (
              <button key={b.id} type="button" onClick={() => setI(k)} aria-label={`Show banner ${k + 1}`} aria-current={k === i}
                className={`h-2.5 rounded-full shadow transition-all ${k === i ? "w-10 bg-white" : "w-2.5 bg-white/60 hover:bg-white"}`} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------- Lab report / QR scan ---------- */
export function LabScan() {
  const labs = products.filter((p) => p.labReport);
  const { packSrc } = useContent();
  return (
    <section className="wave-top relative bg-haldi-soft py-20 md:py-28" id="lab-reports">
      <Seeds className="pointer-events-none absolute left-[4%] top-10 w-20 opacity-70" />
      <Leaf className="pointer-events-none absolute right-[5%] top-16 w-14 rotate-45" />
      <div className="container-x grid items-center gap-14 lg:grid-cols-2">
        {/* phone mockup */}
        <Reveal className="relative mx-auto w-[min(78vw,330px)]">
          <div className="relative rounded-[48px] bg-ink p-3 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.6)]">
            <div className="absolute left-1/2 top-4 z-20 h-6 w-24 -translate-x-1/2 rounded-full bg-ink" />
            <div className="relative aspect-[9/18] overflow-hidden rounded-[38px] bg-white">
              <img src={packSrc(getProduct("turmeric-powder"))} alt="Scanning the QR code on an OCLAY Turmeric Powder pack" className="h-[62%] w-full object-cover" loading="lazy" />
              {/* scan frame */}
              <div className="absolute left-[18%] right-[18%] top-[10%] h-[44%] rounded-3xl border-4 border-white/90 shadow-[0_0_0_999px_rgb(0_0_0/0.25)]">
                <span className="absolute inset-x-2 h-1 animate-scan rounded-full bg-chilli shadow-[0_0_18px_4px_rgb(217_45_32/0.7)]" />
              </div>
              <motion.div
                className="absolute inset-x-3 bottom-3 rounded-3xl bg-white p-4 shadow-[0_-10px_40px_-10px_rgb(0_0_0/0.3)]"
                initial={{ y: "110%" }}
                whileInView={{ y: 0 }}
                viewport={{ once: true }}
                transition={{ type: "spring", stiffness: 120, damping: 16, delay: 0.6 }}
              >
                <p className="flex items-center gap-2 text-sm font-bold text-leaf"><CheckIcon className="size-4" /> Batch report found</p>
                <p className="mt-1 font-display text-xl font-extrabold leading-tight">Turmeric Powder</p>
                <p className="text-sm text-ink-2">Laboratory test report</p>
                <span className="mt-3 flex items-center justify-center gap-2 rounded-full bg-chilli py-2.5 font-display font-bold text-white"><DocIcon className="size-4" /> Open report</span>
              </motion.div>
            </div>
          </div>
          <motion.div className="absolute -left-8 top-16 hidden rounded-2xl bg-white p-3 shadow-card sm:block" initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.9 }}>
            <QrIcon className="size-12 text-ink" />
          </motion.div>
        </Reveal>

        <div>
          <SectionTitle align="left" te="స్కాన్ చేయండి, చూడండి" title="Scan the pack. See the lab report." text="Every OCLAY powder pack has a QR code. Scan it with your phone camera and read the test report for that product. No app needed." />
          <ol className="mt-8 grid gap-4">
            {["Find the QR code on the front of the pack", "Point your phone camera at it", "Read the report, then rate the product"].map((t, i) => (
              <Reveal key={t} delay={0.1 * i} as="li" className="flex items-center gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-chilli font-display text-xl font-extrabold text-white">{i + 1}</span>
                <span className="text-lg font-semibold">{t}</span>
              </Reveal>
            ))}
          </ol>
          <div className="mt-10 grid gap-3 sm:grid-cols-3">
            {labs.map((p, i) => (
              <Reveal key={p.slug} delay={0.1 * i}>
                <a href={p.labReport} target="_blank" rel="noopener" className="group flex items-center gap-3 rounded-2xl bg-white p-3 shadow-card transition hover:-translate-y-1">
                  <img src={packSrc(p)} alt="" className="size-14 rounded-xl object-cover" loading="lazy" />
                  <span>
                    <span className="block font-display font-bold leading-tight">{p.name}</span>
                    <span className="flex items-center gap-1 text-sm font-semibold text-chilli">Report <ArrowRight className="size-3.5 transition group-hover:translate-x-1" /></span>
                  </span>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Farm to kitchen ---------- */
const STEPS = [
  { title: "Sourced from farmers", text: "Chillies, turmeric and seeds from trusted growers.", image: "products/chilli-powder/hero", color: "#D92D20" },
  { title: "Cleaned and sorted", text: "Stones, dust and stems are removed by hand and machine.", image: "products/coriander-powder/hero", color: "#2F8F3A" },
  { title: "Ground in small batches", text: "Slow grinding keeps the colour and aroma natural.", image: "products/turmeric-powder/hero", color: "#E89B00" },
  { title: "Tested in a lab", text: "Each batch is tested before it is packed.", image: "products/turmeric-powder", color: "#0D4F26" },
  { title: "Sealed and delivered", text: "Packed hygienically and sent to your door.", image: "products/chilli-powder", color: "#8A3B12" },
];

export function FarmToKitchen() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 60%"] });
  const line = useTransform(scrollYProgress, [0, 1], [0, 1]);
  return (
    <section ref={ref} className="relative overflow-hidden py-20 md:py-28">
      <Chilli className="pointer-events-none absolute -left-6 top-24 w-32 -rotate-12 opacity-90" />
      <StarAnise className="pointer-events-none absolute right-[3%] top-10 w-16 animate-spin-slow" />
      <div className="container-x">
        <SectionTitle te="పొలం నుండి వంటింటి వరకు" title="From the farm to your kitchen" text="How every OCLAY pack is made, in five careful steps." />
        <div className="relative mt-14">
          <div className="absolute left-0 right-0 top-[27px] hidden h-1.5 rounded-full bg-line lg:block" />
          <motion.div className="absolute left-0 right-0 top-[27px] hidden h-1.5 origin-left rounded-full bg-gradient-to-r from-chilli via-haldi to-leaf lg:block" style={{ scaleX: line }} />
          <ol className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0">
            {STEPS.map((s, i) => (
              <Reveal as="li" key={s.title} delay={0.08 * i} className="w-[76vw] max-w-[300px] shrink-0 snap-start lg:w-auto">
                <span className="relative z-10 grid size-14 place-items-center rounded-full font-display text-2xl font-extrabold text-white ring-8 ring-white" style={{ background: s.color }}>{i + 1}</span>
                <div className="mt-5 overflow-hidden rounded-[24px] bg-white shadow-card ring-1 ring-black/5">
                  <img src={img(s.image)} alt="" className="aspect-[4/3] w-full object-cover" loading="lazy" />
                  <div className="p-4">
                    <h3 className="text-xl font-extrabold">{s.title}</h3>
                    <p className="mt-1 text-[0.95rem] text-ink-2">{s.text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ---------- Recipes ---------- */
export function RecipeCard({ r, i = 0 }) {
  return (
    <Reveal delay={0.08 * i}>
      <Link href={recipeHref(r)} className="group block overflow-hidden rounded-[28px] bg-white shadow-card ring-1 ring-black/5">
        <div className="relative overflow-hidden">
          <img src={toSrc(r.image, 800)} alt="" className="aspect-[4/3] w-full object-cover transition duration-700 group-hover:scale-110" loading="lazy" />
          {r.time && <span className="chip absolute left-4 top-4 bg-white text-ink"><ClockIcon className="size-3.5" /> {r.time}</span>}
          {r.video?.type && r.video.type !== "none" && <span className="chip absolute right-4 top-4 bg-chilli text-white">▶ Video</span>}
          <span className="absolute inset-x-0 bottom-0 h-1.5" style={{ background: r.color }} />
        </div>
        <div className="p-5">
          <p className="font-display font-semibold" style={{ color: r.color }} lang="te">{r.te}</p>
          <h3 className="text-2xl font-extrabold leading-tight">{r.title}</h3>
          <p className="mt-2 line-clamp-2 text-ink-2">{r.intro}</p>
          <span className="mt-4 inline-flex items-center gap-1 font-display font-bold text-chilli">Read recipe <ArrowRight className="size-4 transition group-hover:translate-x-1" /></span>
        </div>
      </Link>
    </Reveal>
  );
}

export function RecipesStrip() {
  const { recipes } = useContent();
  if (!recipes.length) return null;
  return (
    <section className="bg-mint py-20 md:py-28">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionTitle align="left" te="మన వంటలు" title="Cook something tasty tonight" text="Simple recipes from Telugu kitchens, made with OCLAY spices." />
          <Link href="/recipes/" className="btn btn-green">All recipes</Link>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {recipes.slice(0, 4).map((r, i) => <RecipeCard key={r.slug} r={r} i={i} />)}
        </div>
      </div>
    </section>
  );
}

/* ---------- Two CTAs: distributors + WhatsApp ---------- */
export function DualCTA() {
  const chilli = getProduct("chilli-powder");
  const turmeric = getProduct("turmeric-powder");
  const { packSrc } = useContent();
  return (
    <section className="container-x grid gap-5 py-20 md:grid-cols-2 md:py-28">
      <Reveal className="relative isolate overflow-hidden rounded-[34px] bg-chilli p-8 text-white md:p-10">
        <Turmeric className="absolute -right-6 -top-4 -z-10 w-36 rotate-12 opacity-90" />
        <img src={packSrc(chilli)} alt="" className="absolute -bottom-10 -right-10 -z-10 w-56 rotate-12 rounded-[28px] opacity-95 shadow-pack md:w-64" loading="lazy" />
        <UsersIcon className="size-10 text-haldi" />
        <h2 className="mt-4 max-w-[14ch] text-4xl font-extrabold">Sell OCLAY in your area</h2>
        <p className="mt-3 max-w-[30ch] text-white/85">Distributors, wholesalers and retailers across Andhra Pradesh and Telangana.</p>
        <Link href="/distributors/" className="btn btn-white mt-7">Become a distributor</Link>
      </Reveal>
      <Reveal delay={0.1} className="relative isolate overflow-hidden rounded-[34px] bg-leaf p-8 text-white md:p-10">
        <Leaf className="absolute -right-4 -top-4 -z-10 w-28 rotate-90" color="#8BD96F" />
        <img src={packSrc(turmeric)} alt="" className="absolute -bottom-10 -right-10 -z-10 w-56 -rotate-6 rounded-[28px] opacity-95 shadow-pack md:w-64" loading="lazy" />
        <WhatsAppIcon className="size-10 text-haldi" />
        <h2 className="mt-4 max-w-[14ch] text-4xl font-extrabold">Order on WhatsApp</h2>
        <p className="mt-3 max-w-[30ch] text-white/85">Send us your list and address. We will confirm price and delivery.</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <a href={SITE.whatsapp} target="_blank" rel="noopener" className="btn btn-white">Chat with us</a>
          <Link href="/pay/" className="btn btn-outline text-white">Pay online</Link>
        </div>
      </Reveal>
    </section>
  );
}

/* ---------- Promise band ---------- */
export function PromiseBand() {
  return (
    <section className="relative overflow-hidden bg-forest py-20 text-white md:py-24">
      <div aria-hidden="true" className="absolute inset-0 opacity-[0.07] [background-image:radial-gradient(circle_at_center,white_1.5px,transparent_1.6px)] [background-size:22px_22px]" />
      <Chilli className="pointer-events-none absolute left-[6%] top-10 w-28 rotate-[-20deg]" />
      <Leaf className="pointer-events-none absolute bottom-10 right-[8%] w-16" color="#8BD96F" />
      <div className="container-x relative text-center">
        <Reveal>
          <p className="eyebrow-te text-2xl text-haldi" lang="te">మా మాట</p>
          <p className="mx-auto mt-3 max-w-4xl font-display text-[clamp(2rem,1.3rem+3vw,3.6rem)] font-extrabold leading-[1.1]">
            We test every batch so your family gets spices you can trust, at a fair price.
          </p>
          <Squiggle className="mx-auto mt-6 h-4 w-56" />
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {["Pure", "Natural", "Trusted"].map((w) => (
              <span key={w} className="rounded-full bg-white/10 px-5 py-2 font-display text-lg font-bold ring-1 ring-white/20">{w}</span>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
