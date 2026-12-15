"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { mergeContent, liveBanners, liveRecipes } from "@/lib/content";
import { img } from "@/lib/site";
import { DEFAULT_FARM_STEPS } from "@/data/steps";

const Ctx = createContext(null);

// Loads banners, section on/off, recipes and product photos saved in the admin page.
// Before it loads (or in `npm run dev`) the built-in defaults are shown.
export function ContentProvider({ children }) {
  const [content, setContent] = useState(() => mergeContent(null));
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch("/api/content", { cache: "no-store" })
      .then((r) => (r.ok && (r.headers.get("content-type") || "").includes("json") ? r.json() : null))
      .then((c) => { if (alive && c) setContent(mergeContent(c)); })
      .catch(() => {})
      .finally(() => alive && setReady(true));
    return () => { alive = false; };
  }, []);

  const value = useMemo(() => ({
    content,
    ready,
    isOn: (id) => content.sections[id] !== false,
    banners: liveBanners(content),
    recipes: liveRecipes(content),
    // product pack photo: uploaded photo from admin, else the built-in one
    packSrc: (p, size = 800) => content.productImages?.[p.slug] || img(p.images.pack, size),
    hasCustomPack: (p) => Boolean(content.productImages?.[p.slug]),
    farmSteps: content.farmSteps || DEFAULT_FARM_STEPS,
    // photos/videos for a page spot (see mediaSlots in lib/content.js), else the built-in ones
    mediaFor: (id, fallback = []) => (content.media?.[id]?.length ? content.media[id] : fallback),
  }), [content, ready]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useContent() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useContent must be used inside <ContentProvider>");
  return c;
}

// Hides a home page section when the owner switches it off.
export function HomeSection({ id, children }) {
  const { isOn } = useContent();
  return isOn(id) ? children : null;
}
