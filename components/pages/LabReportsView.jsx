"use client";

import PageHero from "../PageHero";
import Reveal, { SectionTitle } from "../Reveal";
import { products } from "@/lib/site";
import { DocIcon, QrIcon, CheckIcon, FlaskIcon } from "../Icons";
import { useContent } from "../ContentProvider";

export default function LabReportsView() {
  const labs = products.filter((p) => p.labReport);
  const pending = products.filter((p) => !p.labReport);
  const { packSrc } = useContent();
  return (
    <>
      <PageHero bg="#FFB703" dark te="ల్యాబ్ రిపోర్టులు" title="Lab reports for every batch" text="We test our spices in a laboratory before they are packed, and publish the reports here. Scan the QR code on your pack to open the same report." crumbs={[{ label: "Lab reports" }]} />
      <section className="container-x pt-4">
        <div className="grid gap-6 md:grid-cols-3">
          {labs.map((p, i) => (
            <Reveal key={p.slug} delay={i * 0.08}>
              <article className="overflow-hidden rounded-[30px] bg-white shadow-card ring-1 ring-black/5">
                <div className="p-4 pb-0" style={{ background: p.tint }}>
                  <img src={packSrc(p)} alt={`OCLAY ${p.name}`} className="aspect-[4/3] w-full rounded-t-[22px] object-cover" loading="lazy" />
                </div>
                <div className="p-6">
                  <p className="eyebrow-te" style={{ color: p.accent }} lang="te">{p.te}</p>
                  <h2 className="text-3xl font-extrabold">{p.name}</h2>
                  <p className="mt-2 flex items-center gap-2 font-semibold text-leaf"><CheckIcon className="size-5" /> Tested before packing</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <a href={p.labReport} target="_blank" rel="noopener" className="btn btn-red btn-sm"><DocIcon className="size-4" /> Open report</a>
                    <a href={`/products/${p.slug}/`} className="btn btn-outline btn-sm text-ink">Buy</a>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-8 rounded-[28px] bg-mint p-6 md:p-8">
          <p className="flex items-center gap-2 font-display text-xl font-bold"><FlaskIcon className="size-6 text-leaf" /> Coming soon</p>
          <p className="mt-2 text-ink-2">Reports for {pending.map((p) => p.name).join(", ")} will be published here as soon as they are ready.</p>
        </Reveal>
      </section>
      <section className="container-x pt-20">
        <SectionTitle te="ఎలా చూడాలి" title="How to read your pack's report" />
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            ["Find the QR code", "It is printed on the front of every OCLAY powder pack."],
            ["Scan with your camera", "Open the camera app and point it at the code. No app needed."],
            ["Read and rate", "The report opens in your browser. You can rate the product after."],
          ].map(([t, d], i) => (
            <Reveal as="li" key={t} delay={i * 0.08} className="rounded-[28px] bg-white p-6 shadow-card ring-1 ring-black/5">
              <span className="grid size-12 place-items-center rounded-full bg-chilli font-display text-2xl font-extrabold text-white">{i + 1}</span>
              <h3 className="mt-4 text-2xl font-extrabold">{t}</h3>
              <p className="mt-1 text-ink-2">{d}</p>
            </Reveal>
          ))}
        </ol>
        <p className="mt-8 flex items-center justify-center gap-2 text-center text-ink-2"><QrIcon className="size-5" /> Lost the pack? You can open any report from this page.</p>
      </section>
    </>
  );
}
