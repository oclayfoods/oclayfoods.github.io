import Link from "next/link";
import Reveal from "./Reveal";
import { Chilli, Leaf, Seeds } from "./Decor";

// Colourful page header used on inner pages.
export default function PageHero({ te, title, text, bg = "#D92D20", dark = false, crumbs = [], children }) {
  return (
    <section className="relative isolate overflow-hidden pb-24 pt-10 md:pb-28 md:pt-14" style={{ background: bg }}>
      <div aria-hidden="true" className="absolute inset-0 -z-10 opacity-[0.12] [background-image:radial-gradient(circle_at_center,white_1.5px,transparent_1.6px)] [background-size:24px_24px]" />
      <Chilli className="pointer-events-none absolute -right-6 top-8 -z-10 w-36 rotate-[-25deg] opacity-90 md:right-[6%]" />
      <Leaf className="pointer-events-none absolute bottom-16 right-[22%] -z-10 hidden w-12 rotate-12 md:block" color="#8BD96F" />
      <Seeds className="pointer-events-none absolute left-[46%] top-6 -z-10 hidden w-16 opacity-60 md:block" color="#FFE08A" />
      <div className={`container-x ${dark ? "text-ink" : "text-white"}`}>
        {crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className={`mb-5 text-sm ${dark ? "text-ink/70" : "text-white/80"}`}>
            <ol className="flex flex-wrap gap-2">
              <li><Link href="/" className="hover:underline">Home</Link></li>
              {crumbs.map((c) => (
                <li key={c.label} className="flex gap-2"><span aria-hidden="true">/</span>{c.href ? <Link href={c.href} className="hover:underline">{c.label}</Link> : <span aria-current="page">{c.label}</span>}</li>
              ))}
            </ol>
          </nav>
        )}
        <Reveal>
          {te && <p className={`eyebrow-te text-2xl ${dark ? "text-chilli-dark" : "text-haldi"}`} lang="te">{te}</p>}
          <h1 className="mt-1 max-w-3xl text-[clamp(2.6rem,1.6rem+4vw,4.8rem)] font-extrabold leading-[1]">{title}</h1>
          {text && <p className={`mt-4 max-w-2xl text-lg md:text-xl ${dark ? "text-ink/75" : "text-white/85"}`}>{text}</p>}
          {children}
        </Reveal>
      </div>
      <svg aria-hidden="true" viewBox="0 0 1440 60" preserveAspectRatio="none" className="absolute inset-x-0 bottom-[-1px] h-12 w-full fill-white md:h-16">
        <path d="M0 60V30C160 8 320 0 480 10s320 34 480 34 320-26 480-34v50z" />
      </svg>
    </section>
  );
}
