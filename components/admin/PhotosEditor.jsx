"use client";

import { useState } from "react";
import { mediaSlots, MAX_SET, MAX_STEPS, STEP_COLORS } from "@/lib/content";
import { products, img } from "@/lib/site";
import { DEFAULT_FARM_STEPS } from "@/data/steps";
import { MediaPicker } from "./MediaLibrary";
import { isVideo } from "./adminApi";
import { PlusIcon, CloseIcon, ArrowLeft, ArrowRight } from "../Icons";

const move = (arr, i, d) => {
  const j = i + d;
  if (j < 0 || j >= arr.length) return arr;
  const a = [...arr];
  [a[i], a[j]] = [a[j], a[i]];
  return a;
};
const toItem = (f) => ({ type: isVideo(f.type || f.url) ? "video" : "image", src: f.url, alt: "" });

function Card({ title, text, children, right }) {
  return (
    <section className="mt-6 rounded-[26px] bg-white p-5 shadow-card ring-1 ring-black/5 md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-extrabold">{title}</h2>
          {text && <p className="mt-1 text-ink-2">{text}</p>}
        </div>
        {right}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

// One spot's photos / GIFs / videos. One item shows alone; two or more become a slideshow.
export function MediaSetEditor({ label, hint, items, onChange, onAdd, fallback, small = false }) {
  const list = items || [];
  const showing = list.length ? list : fallback || [];
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-display text-lg font-bold leading-tight">{label}</p>
        <p className="text-xs font-bold text-ink-2">
          {list.length === 0 ? "Built-in" : list.length === 1 ? (list[0].type === "video" ? "1 video" : "1 photo") : `${list.length} items · slideshow`}
        </p>
      </div>
      {hint && <p className="text-sm text-ink-2">{hint}</p>}
      <ul className={`mt-3 grid gap-3 ${small ? "grid-cols-3 sm:grid-cols-5 lg:grid-cols-7" : "grid-cols-3 sm:grid-cols-4 lg:grid-cols-4"}`}>
        {showing.map((m, i) => (
          <li key={m.src + i} className={`overflow-hidden rounded-2xl bg-mint ring-1 ring-line ${list.length ? "" : "opacity-60"}`}>
            <div className="relative aspect-square">
              {m.type === "video" ? <video src={m.src} className="size-full object-cover" muted playsInline preload="metadata" /> : <img src={m.src} alt="" className="size-full object-cover" />}
              {m.type === "video" && <span className="chip absolute left-1.5 top-1.5 bg-ink/80 text-white">▶</span>}
              {list.length > 0 && <span className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-full bg-white text-xs font-extrabold shadow">{i + 1}</span>}
            </div>
            {list.length > 0 && (
              <div className="flex justify-between gap-1 p-1.5">
                <button type="button" onClick={() => onChange(move(list, i, -1))} disabled={i === 0} className="grid size-7 place-items-center rounded-full bg-white disabled:opacity-30" aria-label={`Move ${i + 1} earlier`}><ArrowLeft className="size-3.5" /></button>
                <button type="button" onClick={() => onChange(list.filter((_, k) => k !== i))} className="grid size-7 place-items-center rounded-full bg-red-50 text-chilli" aria-label={`Remove ${i + 1}`}><CloseIcon className="size-3.5" /></button>
                <button type="button" onClick={() => onChange(move(list, i, 1))} disabled={i === list.length - 1} className="grid size-7 place-items-center rounded-full bg-white disabled:opacity-30" aria-label={`Move ${i + 1} later`}><ArrowRight className="size-3.5" /></button>
              </div>
            )}
          </li>
        ))}
        {list.length < MAX_SET && (
          <li>
            <button type="button" onClick={onAdd} className="grid aspect-square w-full place-items-center rounded-2xl border-2 border-dashed border-line bg-white text-sm font-bold text-ink-2 hover:border-leaf hover:text-ink">
              <span className="grid justify-items-center gap-1 px-2 text-center"><PlusIcon className="size-6" />{list.length ? "Add more" : "Add photos / videos"}</span>
            </button>
          </li>
        )}
      </ul>
      {list.length > 0 && fallback && (
        <button type="button" onClick={() => onChange([])} className="mt-2 text-sm font-bold text-chilli-dark underline">Go back to the built-in photo</button>
      )}
    </div>
  );
}

export default function PhotosEditor({ draft, setDraft, token, onAuthError }) {
  const [picker, setPicker] = useState(null); // { title, apply(files) }
  const steps = draft.farmSteps;
  const setSteps = (next) => setDraft((d) => ({ ...d, farmSteps: typeof next === "function" ? next(d.farmSteps) : next }));
  const setStep = (i, k, v) => setSteps((list) => list.map((s, j) => (j === i ? { ...s, [k]: v } : s)));
  const setMedia = (id, items) => setDraft((d) => {
    const m = { ...d.media };
    if (items.length) m[id] = items; else delete m[id];
    return { ...d, media: m };
  });
  const addTo = (title, apply) => setPicker({ title, apply });

  const slots = mediaSlots(products);
  const groups = [...new Set(slots.map((s) => s.group))];
  const builtIn = {
    "about.hero": [{ type: "image", src: img("products/chilli-powder/hero") }],
    "distributors.banner": [{ type: "image", src: img("distribution/distributor-banner") }],
  };
  for (const p of products) {
    builtIn[`product.${p.slug}.gallery`] = [p.images.pack, p.images.hero, p.images.farm].map((b) => ({ type: "image", src: img(b) }));
    builtIn[`product.${p.slug}.made`] = [{ type: "image", src: img(p.images.farm) }];
  }

  return (
    <>
      <Card
        title="From the farm to your kitchen"
        text="The steps on the home page and About page. Add as many steps as you like. Each step can have one photo, a GIF, a video, or several (they play as a slideshow). Best size: landscape 1200 × 900 px."
        right={<button type="button" onClick={() => setSteps(DEFAULT_FARM_STEPS.map((s) => ({ ...s, media: [...s.media] })))} className="rounded-full bg-mint px-4 py-2 text-sm font-bold">Reset to built-in steps</button>}
      >
        <ol className="grid gap-4">
          {steps.map((s, i) => (
            <li key={s.id} className="rounded-[22px] bg-mint/50 p-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-full font-display text-xl font-extrabold text-white" style={{ background: s.color }}>{i + 1}</span>
                <label className="min-w-[200px] flex-1">
                  <span className="sr-only">Step {i + 1} title</span>
                  <input value={s.title} maxLength={60} onChange={(e) => setStep(i, "title", e.target.value)} placeholder="Step title"
                    className="h-11 w-full rounded-xl border-2 border-line bg-white px-3 font-display text-lg font-bold outline-none focus:border-leaf" aria-label={`Step ${i + 1} title`} />
                </label>
                <div className="flex gap-1">
                  <button type="button" onClick={() => setSteps((l) => move(l, i, -1))} disabled={i === 0} className="grid size-10 place-items-center rounded-full bg-white disabled:opacity-30" aria-label={`Move step ${i + 1} up`}><ArrowLeft className="size-4 rotate-90" /></button>
                  <button type="button" onClick={() => setSteps((l) => move(l, i, 1))} disabled={i === steps.length - 1} className="grid size-10 place-items-center rounded-full bg-white disabled:opacity-30" aria-label={`Move step ${i + 1} down`}><ArrowRight className="size-4 rotate-90" /></button>
                  <button type="button" onClick={() => steps.length > 1 && confirm(`Delete step ${i + 1} "${s.title}"?`) && setSteps((l) => l.filter((_, j) => j !== i))} disabled={steps.length === 1}
                    className="grid size-10 place-items-center rounded-full bg-red-50 text-chilli disabled:opacity-30" aria-label={`Delete step ${i + 1}`}><CloseIcon className="size-4" /></button>
                </div>
              </div>
              <textarea value={s.text} maxLength={220} rows={2} onChange={(e) => setStep(i, "text", e.target.value)} placeholder="Short line under the title (optional)"
                className="mt-3 w-full rounded-xl border-2 border-line bg-white px-3 py-2 outline-none focus:border-leaf" aria-label={`Step ${i + 1} text`} />
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-ink-2">Circle colour</span>
                {STEP_COLORS.map((c) => (
                  <button key={c} type="button" onClick={() => setStep(i, "color", c)} aria-label={`Colour ${c}`} aria-pressed={s.color === c}
                    className={`size-7 rounded-full ring-offset-2 ${s.color === c ? "ring-2 ring-ink" : ""}`} style={{ background: c }} />
                ))}
              </div>
              <div className="mt-4">
                <MediaSetEditor label="Photos / videos for this step" items={s.media} small
                  onChange={(items) => setStep(i, "media", items)}
                  onAdd={() => addTo(`Step ${i + 1}: ${s.title || "photos / videos"}`, (files) => setStep(i, "media", [...s.media, ...files.map(toItem)].slice(0, MAX_SET)))} />
              </div>
            </li>
          ))}
        </ol>
        {steps.length < MAX_STEPS && (
          <button type="button" onClick={() => setSteps((l) => [...l, { id: `s${Date.now().toString(36)}`, title: "", text: "", color: STEP_COLORS[l.length % STEP_COLORS.length], media: [] }])}
            className="mt-4 rounded-full bg-leaf px-5 py-2.5 font-bold text-white"><span className="inline-flex items-center gap-1"><PlusIcon className="size-4" /> Add step</span></button>
        )}
      </Card>

      {groups.map((g) => (
        <Card key={g} title={g === "Pages" ? "Page photos" : g} text={g === "Pages" ? "Photos on the About and Distributors pages. One photo, a video, or several for a slideshow." : "Photos and videos on this product's page. Add several for the gallery; a video plays inside the gallery."}>
          <div className="grid gap-6 lg:grid-cols-2">
            {slots.filter((s) => s.group === g).map((slot) => (
              <MediaSetEditor key={slot.id} label={slot.label} hint={slot.hint} items={draft.media[slot.id]} fallback={builtIn[slot.id]}
                onChange={(items) => setMedia(slot.id, items)}
                onAdd={() => addTo(slot.label, (files) => setMedia(slot.id, [...(draft.media[slot.id] || []), ...files.map(toItem)].slice(0, MAX_SET)))} />
            ))}
          </div>
        </Card>
      ))}

      <MediaPicker token={token} open={Boolean(picker)} kind="any" title={picker?.title} onClose={() => setPicker(null)} onPickMany={(files) => picker?.apply(files)} onAuthError={onAuthError} />
    </>
  );
}
