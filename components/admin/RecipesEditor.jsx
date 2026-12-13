"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { products } from "@/lib/site";
import { youtubeId, toSrc } from "@/lib/content";
import { MediaPicker } from "./MediaLibrary";
import { Card, Switch, TextInput, MediaBox } from "./ContentEditor";
import { PlusIcon, CloseIcon, ArrowLeft, ArrowRight } from "../Icons";

const COLORS = ["#D92D20", "#E89B00", "#3E8E2F", "#8A3B12", "#C2410C", "#1F7A4D", "#0D4F26", "#7C3AED"];
const slugify = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

const emptyRecipe = () => ({
  slug: "", title: "", te: "", time: "", serves: "", level: "Easy", color: "#D92D20", image: "",
  video: { type: "none", src: "" }, link: { label: "", url: "" }, uses: [], intro: "", ingredients: [], steps: [], enabled: true, _new: true,
});

function Lines({ label, value, onChange, placeholder, rows = 6, hint }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-bold text-ink-2">{label}</span>
      <textarea value={(value || []).join("\n")} onChange={(e) => onChange(e.target.value.split("\n"))} rows={rows} placeholder={placeholder}
        className="w-full rounded-xl border-2 border-line bg-white p-3 outline-none focus:border-leaf" />
      {hint && <span className="mt-1 block text-xs text-ink-2">{hint}</span>}
    </label>
  );
}

function RecipeForm({ r, onChange, pick }) {
  const up = (patch) => onChange({ ...r, ...patch });
  const yt = r.video.type === "youtube" && r.video.src && !youtubeId(r.video.src);
  return (
    <div className="grid gap-5 border-t border-line pt-5 lg:grid-cols-[0.8fr_1.2fr]">
      <div className="grid content-start gap-4">
        <MediaBox label="Recipe photo (required)" kind="image" src={r.image ? toSrc(r.image) : ""} onPick={() => pick("image", "Recipe photo", (url) => up({ image: url }))} />
        <div>
          <span className="mb-1 block text-xs font-bold text-ink-2">Video (optional)</span>
          <div className="flex flex-wrap gap-1 rounded-full bg-mint p-1">
            {[["none", "No video"], ["upload", "Upload video"], ["youtube", "YouTube link"]].map(([k, l]) => (
              <button key={k} type="button" onClick={() => up({ video: { type: k, src: k === r.video.type ? r.video.src : "" } })}
                className={`flex-1 rounded-full px-3 py-1.5 text-sm font-bold ${r.video.type === k ? "bg-white shadow" : "text-ink-2"}`}>{l}</button>
            ))}
          </div>
          {r.video.type === "upload" && (
            <div className="mt-3"><MediaBox label="Video file" kind="video" src={r.video.src} onPick={() => pick("video", "Recipe video", (url) => up({ video: { type: "upload", src: url } }))} onClear={() => up({ video: { type: "upload", src: "" } })} /></div>
          )}
          {r.video.type === "youtube" && (
            <div className="mt-3">
              <TextInput label="YouTube video link" value={r.video.src} onChange={(v) => up({ video: { type: "youtube", src: v.trim() } })} placeholder="https://youtu.be/…" maxLength={300} />
              {yt && <p className="mt-1 text-xs font-semibold text-chilli">This does not look like a YouTube video link.</p>}
              {youtubeId(r.video.src) && <img src={`https://i.ytimg.com/vi/${youtubeId(r.video.src)}/hqdefault.jpg`} alt="YouTube preview" className="mt-2 w-full rounded-xl" />}
            </div>
          )}
        </div>
        <div className="grid gap-3 rounded-2xl bg-haldi-soft/70 p-3">
          <p className="text-xs font-bold text-ink-2">Button link (optional): Instagram reel, YouTube channel, blog…</p>
          <TextInput label="Button text" value={r.link.label} onChange={(v) => up({ link: { ...r.link, label: v } })} placeholder="Watch on Instagram" maxLength={40} />
          <TextInput label="Link" value={r.link.url} onChange={(v) => up({ link: { ...r.link, url: v.trim() } })} placeholder="https://www.instagram.com/reel/…" maxLength={300} />
        </div>
      </div>
      <div className="grid content-start gap-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <TextInput label="Recipe name (English)" value={r.title} maxLength={80} onChange={(v) => up({ title: v, ...(r._new ? { slug: slugify(v) } : {}) })} placeholder="Egg Curry" />
          <TextInput label="Telugu name" value={r.te} maxLength={80} onChange={(v) => up({ te: v })} placeholder="గుడ్డు కూర" />
          <TextInput label="Web address" value={r.slug} maxLength={60} onChange={(v) => up({ slug: slugify(v) })} hint={r._new ? "Made from the name. Small letters and dashes." : "Changing this breaks old shared links."} />
          <div className="grid grid-cols-3 gap-2">
            <TextInput label="Time" value={r.time} maxLength={20} onChange={(v) => up({ time: v })} placeholder="30 min" />
            <TextInput label="Serves" value={r.serves} maxLength={20} onChange={(v) => up({ serves: v })} placeholder="4" />
            <TextInput label="Level" value={r.level} maxLength={20} onChange={(v) => up({ level: v })} placeholder="Easy" />
          </div>
        </div>
        <TextInput label="Short description" value={r.intro} maxLength={300} onChange={(v) => up({ intro: v })} placeholder="A spicy, home-style curry…" />
        <div>
          <span className="mb-1 block text-xs font-bold text-ink-2">Colour</span>
          <div className="flex flex-wrap gap-2">
            {COLORS.map((c) => (
              <button key={c} type="button" onClick={() => up({ color: c })} aria-label={`Colour ${c}`} className={`size-9 rounded-full ring-offset-2 ${r.color === c ? "ring-4 ring-ink/40" : ""}`} style={{ background: c }} />
            ))}
          </div>
        </div>
        <div>
          <span className="mb-1 block text-xs font-bold text-ink-2">OCLAY products used</span>
          <div className="flex flex-wrap gap-2">
            {products.map((p) => {
              const on = r.uses.includes(p.slug);
              return (
                <button key={p.slug} type="button" onClick={() => up({ uses: on ? r.uses.filter((x) => x !== p.slug) : [...r.uses, p.slug] })}
                  className={`rounded-full px-3 py-1.5 text-sm font-bold ${on ? "bg-leaf text-white" : "bg-mint"}`}>{on ? "✓ " : ""}{p.name}</button>
              );
            })}
          </div>
        </div>
        <Lines label="Ingredients (one per line)" value={r.ingredients} onChange={(v) => up({ ingredients: v })} placeholder={"4 eggs\n2 onions, chopped\n1 tsp OCLAY Chilli Powder"} />
        <Lines label="Method steps (one step per line)" value={r.steps} onChange={(v) => up({ steps: v })} rows={8} placeholder={"Boil the eggs for 10 minutes.\nFry onions until golden."} />
      </div>
    </div>
  );
}

export default function RecipesEditor({ draft, setDraft, token, onAuthError }) {
  const [open, setOpen] = useState(null); // index being edited
  const [picker, setPicker] = useState(null);
  const recipes = draft.recipes;
  const setList = (list) => setDraft((d) => ({ ...d, recipes: list }));
  const update = (i, r) => setList(recipes.map((x, k) => (k === i ? r : x)));
  const move = (i, d) => { const j = i + d; if (j < 0 || j >= recipes.length) return; const a = [...recipes]; [a[i], a[j]] = [a[j], a[i]]; setList(a); setOpen(open === i ? j : open); };
  const pick = (kind, title, apply) => setPicker({ kind, title, apply });

  return (
    <Card title="Recipes" text="Add, edit or hide recipes. Each recipe can have a photo, a video (upload or YouTube) and a button link. The first 4 show on the home page."
      right={<button type="button" disabled={recipes.length >= 40} onClick={() => { setList([emptyRecipe(), ...recipes]); setOpen(0); }} className="btn btn-red btn-sm disabled:opacity-50"><PlusIcon className="size-4" /> Add recipe</button>}>
      {draft.sections.recipes === false && <p className="mb-3 rounded-2xl bg-haldi-soft p-3 text-sm font-semibold">The recipes section is switched off on the home page (Banners & sections). The Recipes page still works.</p>}
      <ul className="grid gap-3">
        {recipes.map((r, i) => (
          <li key={i} className={`rounded-[22px] p-3 ring-1 ring-line md:p-4 ${r.enabled ? "bg-white" : "bg-red-50/60"}`}>
            <div className="flex flex-wrap items-center gap-3">
              <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-mint">{r.image && <img src={toSrc(r.image, 800)} alt="" className="size-full object-cover" />}</div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-lg font-bold leading-tight">{r.title || "New recipe"}</p>
                <p className="truncate text-sm text-ink-2">{[r.te, r.time, r.video.type !== "none" ? "▶ video" : "", r.link.url ? "🔗 link" : ""].filter(Boolean).join(" · ") || "Fill in the details"}</p>
              </div>
              <span className="flex items-center gap-2">
                <Switch on={r.enabled} onChange={(v) => update(i, { ...r, enabled: v })} label={`${r.title || "Recipe"} visible`} />
                <span className={`hidden text-xs font-bold sm:inline ${r.enabled ? "text-leaf" : "text-chilli"}`}>{r.enabled ? "Showing" : "Hidden"}</span>
              </span>
              <span className="flex gap-1">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="grid size-9 place-items-center rounded-full bg-mint disabled:opacity-40" aria-label="Move up"><ArrowLeft className="size-4 rotate-90" /></button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === recipes.length - 1} className="grid size-9 place-items-center rounded-full bg-mint disabled:opacity-40" aria-label="Move down"><ArrowRight className="size-4 rotate-90" /></button>
                <button type="button" onClick={() => setOpen(open === i ? null : i)} className="btn btn-sm btn-outline min-h-9 text-ink">{open === i ? "Close" : "Edit"}</button>
                <button type="button" onClick={() => { if (confirm(`Delete "${r.title || "this recipe"}"?`)) { setList(recipes.filter((_, k) => k !== i)); setOpen(null); } }} className="grid size-9 place-items-center rounded-full bg-red-50 text-chilli" aria-label="Delete recipe"><CloseIcon className="size-4" /></button>
              </span>
            </div>
            <AnimatePresence initial={false}>
              {open === i && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                  <div className="pt-4"><RecipeForm r={r} onChange={(nr) => update(i, nr)} pick={pick} /></div>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        ))}
      </ul>
      <MediaPicker token={token} open={Boolean(picker)} kind={picker?.kind} title={picker?.title} onClose={() => setPicker(null)} onPick={(url) => picker?.apply(url)} onAuthError={onAuthError} />
    </Card>
  );
}
