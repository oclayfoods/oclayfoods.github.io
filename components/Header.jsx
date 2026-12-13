"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { NAV } from "@/lib/site";
import { useCart, useShipping } from "./CartProvider";
import { useContent } from "./ContentProvider";
import { CartIcon, MenuIcon, CloseIcon, FlaskIcon, TruckIcon, LeafIcon, WhatsAppIcon } from "./Icons";
import { SITE } from "@/lib/site";

function AnnouncementBar() {
  const shipping = useShipping();
  const { content } = useContent();
  const icons = [<FlaskIcon key="f" className="size-4" />, <TruckIcon key="t" className="size-4" />, <LeafIcon key="l" className="size-4" />, <span key="s" className="font-display">✦</span>];
  const custom = content.announcements?.length ? content.announcements.map((text, i) => ({ icon: icons[i % icons.length], text: text.replace("{freeAbove}", shipping.freeAbove) })) : null;
  const items = custom || [
    { icon: <FlaskIcon className="size-4" />, text: "Every batch lab-tested" },
    { icon: <TruckIcon className="size-4" />, text: `Free delivery above ₹${shipping.freeAbove}` },
    { icon: <LeafIcon className="size-4" />, text: "100% vegetarian, no artificial colour" },
    { icon: <span className="font-display">✦</span>, text: "స్వచ్ఛమైన రుచి, నమ్మకమైన నాణ్యత" },
  ];
  const row = (hidden) => (
    <ul className="flex shrink-0 items-center gap-10 pr-10" aria-hidden={hidden || undefined}>
      {items.map((it, i) => (
        <li key={i} className="flex items-center gap-2 whitespace-nowrap">{it.icon}{it.text}</li>
      ))}
    </ul>
  );
  return (
    <div className="overflow-hidden bg-chilli text-white text-[0.85rem] font-semibold">
      <div className="flex w-max animate-marquee py-2 hover:[animation-play-state:paused]">
        {row(false)}{row(true)}{row(true)}{row(true)}
      </div>
    </div>
  );
}

export default function Header() {
  const pathname = usePathname() || "/";
  const { totals, setOpen } = useCart();
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 10);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  useEffect(() => setMenu(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = menu ? "hidden" : "";
  }, [menu]);

  const active = (href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <AnnouncementBar />
      <header className={`sticky top-0 z-50 bg-white/95 backdrop-blur transition-shadow ${scrolled ? "shadow-[0_10px_30px_-18px_rgb(0_0_0/0.35)]" : ""}`}>
        <div className="container-x flex h-[76px] items-center gap-6">
          <Link href="/" className="shrink-0" aria-label="OCLAY home">
            <img src="/images/logo/oclay-logo.webp" alt="OCLAY" width="600" height="223" className={`w-auto transition-all ${scrolled ? "h-10" : "h-12"}`} />
          </Link>

          <nav aria-label="Main" className="ml-auto hidden lg:block">
            <ul className="flex items-center gap-1">
              {NAV.map((n) => (
                <li key={n.href} className="relative">
                  <Link
                    href={n.href}
                    className={`relative block rounded-full px-3.5 py-2 font-display text-[1.02rem] font-semibold transition-colors ${active(n.href) ? "text-chilli" : "text-ink hover:text-chilli"}`}
                  >
                    {n.label}
                    {active(n.href) && (
                      <motion.span layoutId="nav-dot" className="absolute -bottom-0.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-chilli" />
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-2 lg:ml-2">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="relative grid size-12 place-items-center rounded-full bg-haldi-soft text-ink transition hover:bg-haldi"
              aria-label={`Open cart, ${totals.count} items`}
            >
              <CartIcon className="size-6" />
              <AnimatePresence>
                {totals.count > 0 && (
                  <motion.span
                    key={totals.count}
                    initial={{ scale: 0.4 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 18 }}
                    className="absolute -right-1 -top-1 grid h-6 min-w-6 place-items-center rounded-full bg-chilli px-1.5 text-xs font-bold text-white"
                  >
                    {totals.count}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
            <button type="button" className="grid size-12 place-items-center rounded-full border-2 border-line lg:hidden" onClick={() => setMenu(true)} aria-label="Open menu">
              <MenuIcon className="size-6" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menu && (
          <motion.div className="fixed inset-0 z-[60] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button className="absolute inset-0 bg-forest/60" aria-label="Close menu" onClick={() => setMenu(false)} />
            <motion.nav
              aria-label="Mobile"
              className="absolute right-0 top-0 flex h-full w-[min(360px,88vw)] flex-col bg-white p-6"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
            >
              <div className="flex items-center justify-between">
                <img src="/images/logo/oclay-logo.webp" alt="OCLAY" className="h-10 w-auto" />
                <button type="button" className="grid size-11 place-items-center rounded-full border-2 border-line" onClick={() => setMenu(false)} aria-label="Close menu">
                  <CloseIcon />
                </button>
              </div>
              <ul className="mt-8 grid gap-1">
                {NAV.map((n, i) => (
                  <motion.li key={n.href} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i }}>
                    <Link href={n.href} className={`block rounded-2xl px-4 py-3 font-display text-xl font-bold ${active(n.href) ? "bg-haldi-soft text-chilli" : "hover:bg-mint"}`}>
                      {n.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <a href={SITE.whatsapp} target="_blank" rel="noopener" className="btn btn-green mt-auto">
                <WhatsAppIcon className="size-5" /> Order on WhatsApp
              </a>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
