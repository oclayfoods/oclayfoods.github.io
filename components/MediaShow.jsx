"use client";

import { useEffect, useRef, useState } from "react";

// Shows a "media set": one photo/GIF/video, or a slideshow when there are several.
// Photos change every few seconds; a video plays to the end, then the next item shows.
export default function MediaShow({ items, className = "", fit = "object-cover", alt = "", interval = 4500, eager = false, rounded = "" }) {
  const list = (items || []).filter((m) => m && m.src);
  const n = list.length;
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const vids = useRef([]);
  const cur = list[Math.min(i, Math.max(0, n - 1))];

  useEffect(() => { if (i >= n) setI(0); }, [i, n]);
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) setPaused(true);
  }, []);
  useEffect(() => {
    if (n < 2 || paused || !cur || cur.type === "video") return;
    const t = setTimeout(() => setI((x) => (x + 1) % n), interval);
    return () => clearTimeout(t);
  }, [i, n, cur, paused, interval]);
  // only the visible video plays
  useEffect(() => {
    vids.current.forEach((v, k) => {
      if (!v) return;
      if (k === i) { v.currentTime = 0; v.play?.().catch(() => {}); } else v.pause?.();
    });
  }, [i]);

  if (!n) return null;
  return (
    <div className={`relative overflow-hidden ${rounded} ${className}`}>
      {list.map((m, k) => {
        const on = k === i;
        const common = `absolute inset-0 size-full ${fit} transition-opacity duration-700 ${on ? "opacity-100" : "opacity-0"}`;
        return m.type === "video" ? (
          <video
            key={m.src + k}
            ref={(el) => { vids.current[k] = el; }}
            src={m.src}
            className={common}
            muted
            playsInline
            autoPlay={on}
            loop={n === 1}
            preload={on ? "auto" : "metadata"}
            onEnded={() => n > 1 && setI((x) => (x + 1) % n)}
            aria-label={m.alt || alt || undefined}
            aria-hidden={!on}
          />
        ) : (
          <img key={m.src + k} src={m.src} alt={on ? (m.alt || alt) : ""} aria-hidden={!on} className={common} loading={eager && k === 0 ? "eager" : "lazy"} />
        );
      })}
      {n > 1 && (
        <div className="absolute inset-x-0 bottom-2 z-10 flex justify-center gap-1.5">
          {list.map((_, k) => (
            <button
              key={k}
              type="button"
              onClick={() => { setI(k); setPaused(true); }}
              aria-label={`Show ${k + 1} of ${n}`}
              aria-current={k === i ? "true" : undefined}
              className={`h-2 rounded-full bg-white shadow transition-all ${k === i ? "w-6" : "w-2 opacity-70 hover:opacity-100"}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// For spots that show a photo at its natural height: one photo stays a plain photo,
// a video or several items become a fixed-shape box.
export function MediaBlock({ items, alt = "", className = "", aspect = "aspect-[16/10]", eager = false }) {
  const list = (items || []).filter((m) => m && m.src);
  if (list.length === 1 && list[0].type !== "video") {
    return <img src={list[0].src} alt={list[0].alt || alt} className={`w-full ${className}`} loading={eager ? "eager" : "lazy"} />;
  }
  return <MediaShow items={list} alt={alt} className={`w-full ${aspect} ${className}`} eager={eager} />;
}
