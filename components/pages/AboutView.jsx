"use client";

import Link from "next/link";
import PageHero from "../PageHero";
import Reveal, { SectionTitle } from "../Reveal";
import { FarmToKitchen, PromiseBand } from "../home/HomeSections";
import { img } from "@/lib/site";
import { useContent } from "../ContentProvider";
import { MediaBlock } from "../MediaShow";
import { FlaskIcon, LeafIcon, ShieldIcon, UsersIcon } from "../Icons";

const VALUES = [
  { icon: FlaskIcon, title: "Tested, not just claimed", text: "Every batch goes to a lab and we publish the report.", bg: "bg-chilli" },
  { icon: LeafIcon, title: "Natural colour and aroma", text: "No artificial colour. The spice speaks for itself.", bg: "bg-leaf" },
  { icon: ShieldIcon, title: "Hygienic processing", text: "Cleaned, ground and sealed in clean conditions.", bg: "bg-haldi text-ink" },
  { icon: UsersIcon, title: "Fair to everyone", text: "Fair prices for families and fair dealings with farmers and partners.", bg: "bg-forest" },
];

export default function AboutView() {
  const { mediaFor } = useContent();
  return (
    <>
      <PageHero te="మా గురించి" title="About OCLAY Foods" text="A Hyderabad food company making spices, masalas and everyday cooking essentials you can trust." crumbs={[{ label: "About" }]} />
      <section className="container-x grid items-center gap-12 pt-4 lg:grid-cols-2">
        <Reveal><MediaBlock items={mediaFor("about.hero", [{ type: "image", src: img("products/chilli-powder/hero", 1600), alt: "A farmer harvesting red chillies" }])} alt="OCLAY Foods" className="rounded-[32px] shadow-card" eager /></Reveal>
        <Reveal delay={0.1}>
          <p className="eyebrow-te text-xl text-chilli" lang="te">మా కథ</p>
          <h2 className="text-4xl font-extrabold md:text-5xl">Authentic taste, food you can trust</h2>
          <p className="mt-4 text-lg text-ink-2">OCLAY Foods Pvt. Ltd. sources from trusted farmers, processes in hygienic conditions and tests each batch before it reaches you. Our aim is simple: authentic taste and food you can trust, at a fair price.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-[24px] bg-haldi-soft p-5"><h3 className="text-xl font-extrabold">Our vision</h3><p className="mt-1 text-ink-2">To become one of India's most trusted food brands through purity, quality and care for customers.</p></div>
            <div className="rounded-[24px] bg-mint p-5"><h3 className="text-xl font-extrabold">Our mission</h3><p className="mt-1 text-ink-2">Safe, hygienic and authentic food, and lasting relationships with customers, distributors and partners.</p></div>
          </div>
        </Reveal>
      </section>
      <section className="container-x pt-20">
        <SectionTitle te="మా విలువలు" title="What we stand for" />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map(({ icon: Icon, title, text, bg }, i) => (
            <Reveal key={title} delay={i * 0.08} className="rounded-[28px] bg-white p-6 shadow-card ring-1 ring-black/5">
              <span className={`grid size-14 place-items-center rounded-2xl text-white ${bg}`}><Icon className="size-7" /></span>
              <h3 className="mt-4 text-2xl font-extrabold">{title}</h3>
              <p className="mt-1 text-ink-2">{text}</p>
            </Reveal>
          ))}
        </div>
      </section>
      <FarmToKitchen />
      <PromiseBand />
      <section className="container-x pt-20 text-center">
        <Reveal>
          <h2 className="text-4xl font-extrabold">Taste the difference</h2>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/products/" className="btn btn-red">Shop products</Link>
            <Link href="/distributors/" className="btn btn-outline text-ink">Become a distributor</Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
