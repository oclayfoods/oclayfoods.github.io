"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import PageHero from "../PageHero";
import { RecipeCard } from "../home/HomeSections";
import { useContent } from "../ContentProvider";
import { getProduct } from "@/lib/site";
import { toSrc, youtubeId } from "@/lib/content";
import { ClockIcon, UsersIcon, CheckIcon, ArrowRight } from "../Icons";
import Reveal from "../Reveal";

export function RecipesList() {
  const { recipes } = useContent();
  return (
    <>
      <PageHero bg="#1C8C3C" te="మన వంటలు" title="Recipes from Telugu kitchens" text="Simple, tasty dishes you can make tonight with OCLAY spices." crumbs={[{ label: "Recipes" }]} />
      <section className="container-x pt-4">
        {recipes.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {recipes.map((r, i) => <RecipeCard key={r.slug} r={r} i={i} />)}
          </div>
        ) : <p className="text-center text-lg text-ink-2">New recipes are coming soon.</p>}
      </section>
    </>
  );
}

function RecipeVideo({ video, title }) {
  if (!video || video.type === "none" || !video.src) return null;
  if (video.type === "youtube") {
    const id = youtubeId(video.src);
    if (!id) return null;
    return (
      <div className="mt-6 aspect-video overflow-hidden rounded-[28px] bg-ink shadow-card">
        <iframe className="size-full" src={`https://www.youtube-nocookie.com/embed/${id}`} title={`${title} video`} loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
      </div>
    );
  }
  return <video src={video.src} controls playsInline preload="metadata" className="mt-6 w-full rounded-[28px] bg-ink shadow-card" aria-label={`${title} video`} />;
}

// Shows the live (admin-edited) recipe if there is one, else the built-in version.
export function RecipeDetail({ slug, fallback = null }) {
  const { recipes, ready } = useContent();
  const r = recipes.find((x) => x.slug === slug) || fallback;
  if (!r) {
    return (
      <section className="container-x py-20 text-center">
        <h1 className="text-4xl font-extrabold">{ready ? "Recipe not found" : "Loading recipe…"}</h1>
        {ready && <Link href="/recipes/" className="btn btn-red mt-6">All recipes</Link>}
      </section>
    );
  }
  const uses = (r.uses || []).map(getProduct).filter(Boolean);
  return (
    <>
      <PageHero bg={r.color || "#D92D20"} te={r.te} title={r.title} text={r.intro} crumbs={[{ label: "Recipes", href: "/recipes/" }, { label: r.title }]}>
        <div className="mt-6 flex flex-wrap gap-2">
          {r.time && <span className="chip bg-white text-ink"><ClockIcon className="size-4" /> {r.time}</span>}
          {r.serves && <span className="chip bg-white text-ink"><UsersIcon className="size-4" /> Serves {r.serves}</span>}
          {r.level && <span className="chip bg-white text-ink">{r.level}</span>}
        </div>
        {r.link?.url && (
          <a href={r.link.url} target="_blank" rel="noopener" className="btn btn-white mt-6">{r.link.label || "Watch the video"} <ArrowRight className="size-4" /></a>
        )}
      </PageHero>
      <section className="container-x grid gap-10 pt-4 lg:grid-cols-[0.9fr_1.1fr]">
        <Reveal>
          <img src={toSrc(r.image, 1600)} alt={r.title} className="aspect-[4/3] w-full rounded-[30px] object-cover shadow-card" />
          <RecipeVideo video={r.video} title={r.title} />
          {r.ingredients?.length > 0 && (
            <div className="mt-6 rounded-[28px] bg-haldi-soft p-6">
              <h2 className="text-2xl font-extrabold">Ingredients</h2>
              <ul className="mt-4 grid gap-2.5">
                {r.ingredients.map((x, i) => (
                  <li key={i} className="flex gap-3"><CheckIcon className="mt-1 size-5 shrink-0 text-leaf" /><span>{x}</span></li>
                ))}
              </ul>
            </div>
          )}
        </Reveal>
        <div>
          {r.steps?.length > 0 && (
            <>
              <h2 className="text-3xl font-extrabold">Method</h2>
              <ol className="mt-6 grid gap-5">
                {r.steps.map((s, i) => (
                  <Reveal as="li" key={i} delay={i * 0.05} className="flex gap-4">
                    <span className="grid size-11 shrink-0 place-items-center rounded-full font-display text-xl font-extrabold text-white" style={{ background: r.color || "#D92D20" }}>{i + 1}</span>
                    <p className="whitespace-pre-line pt-1.5 text-lg">{s}</p>
                  </Reveal>
                ))}
              </ol>
            </>
          )}
          {uses.length > 0 && <UsedProducts uses={uses} />}
        </div>
      </section>
    </>
  );
}

function UsedProducts({ uses }) {
  const { packSrc } = useContent();
  return (
    <div className="mt-10 rounded-[28px] bg-white p-6 shadow-card ring-1 ring-black/5">
      <h3 className="text-2xl font-extrabold">OCLAY products in this recipe</h3>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {uses.map((p) => (
          <li key={p.slug}>
            <Link href={`/products/${p.slug}/`} className="flex items-center gap-3 rounded-2xl p-2 transition hover:bg-mint">
              <img src={packSrc(p)} alt="" className="size-14 rounded-xl object-cover" />
              <span className="font-display text-lg font-bold">{p.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

// /recipe/?r=slug — for recipes the owner adds in the admin page
export function RecipeQueryView() {
  const [slug, setSlug] = useState(null);
  useEffect(() => { setSlug(new URLSearchParams(window.location.search).get("r") || ""); }, []);
  if (slug === null) return null;
  return <RecipeDetail slug={slug} />;
}

// "Cook with this product" on product pages
export function CookWith({ slug, name }) {
  const { recipes } = useContent();
  const list = recipes.filter((r) => (r.uses || []).includes(slug)).slice(0, 4);
  if (!list.length) return null;
  return (
    <section className="bg-mint py-16 md:py-20">
      <div className="container-x">
        <p className="eyebrow-te text-xl text-chilli" lang="te">ఈ రుచితో వంటలు</p>
        <h2 className="mt-1 text-[clamp(2.2rem,1.5rem+2.6vw,3.6rem)] font-extrabold">Cook with {name}</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((r, i) => <RecipeCard key={r.slug} r={r} i={i} />)}
        </div>
      </div>
    </section>
  );
}
