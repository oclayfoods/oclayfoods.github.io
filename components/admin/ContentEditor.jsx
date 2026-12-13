"use client";

import { useState } from "react";
import { SECTIONS, DEFAULT_BANNER, DEFAULT_ANNOUNCEMENTS } from "@/lib/content";
import { products, img } from "@/lib/site";
import { MediaPicker } from "./MediaLibrary";
import { isVideo } from "./adminApi";
import { PlusIcon, CloseIcon, ArrowLeft, ArrowRight } from "../Icons";

export function Switch({ on, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}
      className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${on ? "bg-leaf" : "bg-line"}`}>
      <span className={`absolute top-1 size-6 rounded-full bg-white shadow transition-all ${on ? "left-7" : "left-1"}`} />
    </button>
  );
}

export function Card({ title, text, children, right }) {
  return (
    <section className="mt-6 rounded-[26px] bg-white p-5 shadow-card ring-1 ring-black/5 md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold">{title}</h2>
          {text && <p className="mt-1 max-w-2xl text-ink-2">{text}</p>}
        </div>
        {right}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function TextInput({ label, value, onChange, placeholder, hint, maxLength = 200, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-xs font-bold text-ink-2">{label}</span>
      <input value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} maxLength={maxLength}
        className="h-11 w-full rounded-xl border-2 border-line bg-white px-3 outline-none focus:border-leaf" />
      {hint && <span className="mt-1 block text-xs text-ink-2">{hint}</span>}
    </label>
  );
}

export function MediaBox({ src, onPick, onClear, label, kind = "any", small = false }) {
  const video = isVideo(src);
  return (
    <div>
      <span className="mb-1 block text-xs font-bold text-ink-2">{label}</span>
      <div className={`relative overflow-hidden rounded-2xl border-2 border-dashed border-line bg-mint/50 ${small ? "aspect-square w-28" : "aspect-video w-full"}`}>
        {src ? (
          video ? <video src={src} className="size-full object-cover" muted playsInline autoPlay loop /> : <img src={src} alt="" className="size-full object-cover" />
        ) : (
          <button type="button" onClick={onPick} className="grid size-full place-items-center text-sm font-bold text-ink-2 hover:text-ink">
            <span className="grid justify-items-center gap-1"><PlusIcon className="size-6" /> {kind === "video" ? "Choose video" : kind === "image" ? "Choose photo" : "Choose photo / video"}</span>
          </button>
        )}
      </div>
      {src && (
        <div className="mt-1.5 flex gap-2">
          <button type="button" onClick={onPick} className="rounded-full bg-mint px-3 py-1 text-xs font-bold">Change</button>
          {onClear && <button type="button" onClick={onClear} className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-chilli-dark">Remove</button>}
        </div>
      )}
    </div>
  );
}

const move = (arr, i, d) => {
  const j = i + d;
  if (j < 0 || j >= arr.length) return arr;
  const a = [...arr];
  [a[i], a[j]] = [a[j], a[i]];
  return a;
};

export default function ContentEditor({ draft, setDraft, token, onAuthError }) {
  const [picker, setPicker] = useState(null); // { kind, title, apply(url) }
  const set = (k, v) => setDraft((d) => ({ ...d, [k]: v }));
  const setBanner = (i, patch) => set("banners", draft.banners.map((b, k) => (k === i ? { ...b, ...patch } : b)));

  return (
    <>
      <Card title="Home page sections" text="Switch any section on or off. Off sections are hidden from the home page.">
        <ul className="grid gap-2 sm:grid-cols-2">
          {SECTIONS.map((s) => {
            const on = draft.sections[s.id] !== false;
            return (
              <li key={s.id} className={`flex items-center justify-between gap-3 rounded-2xl px-4 py-3 ${on ? "bg-mint/70" : "bg-red-50"}`}>
                <span className="font-semibold">{s.label}</span>
                <span className="flex items-center gap-2">
                  <span className={`text-xs font-bold ${on ? "text-leaf" : "text-chilli"}`}>{on ? "On" : "Off"}</span>
                  <Switch on={on} onChange={(v) => set("sections", { ...draft.sections, [s.id]: v })} label={`${s.label} ${on ? "on" : "off"}`} />
                </span>
              </li>
            );
          })}
        </ul>
      </Card>

      <Card title="Big banner" text="Photos, GIFs or videos. With more than one, they change automatically (videos play to the end). Videos play muted. Best size: 1600 × 750 for computer, 800 × 1200 for phone."
        right={<button type="button" disabled={draft.banners.length >= 10} onClick={() => setPicker({ kind: "any", title: "Add a banner", apply: (url) => set("banners", [...draft.banners, { id: `b${Date.now().toString(36)}`, enabled: true, type: isVideo(url) ? "video" : "image", src: url, mobileSrc: "", link: "", alt: "" }]) })}
          className="btn btn-red btn-sm disabled:opacity-50"><PlusIcon className="size-4" /> Add banner</button>}>
        {draft.sections.banner === false && <p className="mb-3 rounded-2xl bg-haldi-soft p-3 text-sm font-semibold">The banner section is switched off above, so these will not show until you switch it on.</p>}
        {draft.banners.length === 0 && <p className="rounded-2xl border-2 border-dashed border-line p-6 text-center text-ink-2">No banners. The section will be empty. Add one, or <button type="button" className="font-bold text-leaf underline" onClick={() => set("banners", [{ ...DEFAULT_BANNER }])}>bring back the OCLAY banner</button>.</p>}
        <ul className="grid gap-4">
          {draft.banners.map((b, i) => (
            <li key={b.id} className={`grid gap-4 rounded-[22px] p-4 md:grid-cols-[1.2fr_0.5fr_1fr] ${b.enabled ? "bg-mint/50" : "bg-red-50/70"}`}>
              <MediaBox label={`Banner ${i + 1}: ${b.type === "video" ? "video" : "photo / GIF"} (computer)`} src={b.src}
                onPick={() => setPicker({ kind: "any", title: "Choose banner photo / video", apply: (url) => setBanner(i, { src: url, type: isVideo(url) ? "video" : "image" }) })} />
              <MediaBox small label="Phone version (optional)" src={b.mobileSrc} kind={b.type === "video" ? "video" : "image"}
                onPick={() => setPicker({ kind: b.type === "video" ? "video" : "image", title: "Choose phone version", apply: (url) => setBanner(i, { mobileSrc: url }) })} onClear={() => setBanner(i, { mobileSrc: "" })} />
              <div className="grid content-start gap-3">
                <TextInput label="Open this page when clicked (optional)" value={b.link} onChange={(v) => setBanner(i, { link: v })} placeholder="/products/chilli-powder/ or https://…" maxLength={300} />
                <TextInput label="Short description (for Google and blind users)" value={b.alt} onChange={(v) => setBanner(i, { alt: v })} placeholder="Diwali offer on OCLAY spices" maxLength={140} />
                <div className="flex flex-wrap items-center gap-2">
                  <Switch on={b.enabled} onChange={(v) => setBanner(i, { enabled: v })} label={`Banner ${i + 1} visible`} />
                  <span className={`text-sm font-bold ${b.enabled ? "text-leaf" : "text-chilli"}`}>{b.enabled ? "Showing" : "Hidden"}</span>
                  <span className="ml-auto flex gap-1">
                    <button type="button" onClick={() => set("banners", move(draft.banners, i, -1))} disabled={i === 0} className="grid size-9 place-items-center rounded-full bg-white disabled:opacity-40" aria-label="Move up"><ArrowLeft className="size-4 rotate-90" /></button>
                    <button type="button" onClick={() => set("banners", move(draft.banners, i, 1))} disabled={i === draft.banners.length - 1} className="grid size-9 place-items-center rounded-full bg-white disabled:opacity-40" aria-label="Move down"><ArrowRight className="size-4 rotate-90" /></button>
                    <button type="button" onClick={() => confirm("Remove this banner? (The file stays in Media.)") && set("banners", draft.banners.filter((_, k) => k !== i))} className="grid size-9 place-items-center rounded-full bg-white text-chilli" aria-label="Remove banner"><CloseIcon className="size-4" /></button>
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Top red strip messages" text="Short offers or news shown in the moving strip at the very top. Use {freeAbove} to show your free-delivery amount."
        right={<button type="button" onClick={() => set("announcements", [...DEFAULT_ANNOUNCEMENTS])} className="btn btn-sm btn-outline text-ink">Reset</button>}>
        <ul className="grid gap-2">
          {draft.announcements.map((a, i) => (
            <li key={i} className="flex gap-2">
              <input value={a} maxLength={90} onChange={(e) => set("announcements", draft.announcements.map((x, k) => (k === i ? e.target.value : x)))}
                className="h-11 w-full rounded-xl border-2 border-line px-3 outline-none focus:border-leaf" aria-label={`Message ${i + 1}`} />
              <button type="button" onClick={() => set("announcements", draft.announcements.filter((_, k) => k !== i))} className="grid size-11 shrink-0 place-items-center rounded-xl bg-red-50 text-chilli" aria-label={`Remove message ${i + 1}`}><CloseIcon className="size-4" /></button>
            </li>
          ))}
        </ul>
        {draft.announcements.length < 6 && <button type="button" onClick={() => set("announcements", [...draft.announcements, ""])} className="mt-3 rounded-full bg-mint px-4 py-2 text-sm font-bold"><span className="inline-flex items-center gap-1"><PlusIcon className="size-4" /> Add message</span></button>}
      </Card>

      <Card title="Product photos" text="Upload a new pack photo for any product. It replaces the main photo on cards, product page, cart and hero. Square photos look best.">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => {
            const custom = draft.productImages[p.slug];
            return (
              <li key={p.slug} className="flex gap-4 rounded-2xl bg-mint/50 p-3">
                <MediaBox small kind="image" label={custom ? "Your photo" : "Built-in photo"} src={custom || img(p.images.pack)}
                  onPick={() => setPicker({ kind: "image", title: `Photo for ${p.name}`, apply: (url) => set("productImages", { ...draft.productImages, [p.slug]: url }) })}
                  onClear={custom ? () => { const n = { ...draft.productImages }; delete n[p.slug]; set("productImages", n); } : undefined} />
                <div className="pt-5">
                  <p className="font-display text-lg font-bold leading-tight">{p.name}</p>
                  <p className="text-sm text-ink-2">{custom ? "Custom photo" : "Default photo"}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </Card>

      <MediaPicker token={token} open={Boolean(picker)} kind={picker?.kind} title={picker?.title} onClose={() => setPicker(null)} onPick={(url) => picker?.apply(url)} onAuthError={onAuthError} />
    </>
  );
}
