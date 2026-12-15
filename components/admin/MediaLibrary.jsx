"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { api, uploadFile, fmtBytes, isVideo } from "./adminApi";
import { MEDIA_TYPES, MAX_UPLOAD_MB } from "@/lib/content";
import { CloseIcon, CheckIcon, PlusIcon } from "../Icons";

const ACCEPT = Object.keys(MEDIA_TYPES).join(",");

function Thumb({ f }) {
  return isVideo(f.type || f.url) ? (
    <video src={f.url} className="size-full object-cover" muted playsInline preload="metadata" onMouseEnter={(e) => e.currentTarget.play().catch(() => {})} onMouseLeave={(e) => e.currentTarget.pause()} />
  ) : (
    <img src={f.url} alt="" className="size-full object-cover" loading="lazy" />
  );
}

// The media library. With onPick it works as a picker (click a file to choose it).
export default function MediaLibrary({ token, onPick, onPickMany, kind = "any", onAuthError }) {
  const multi = Boolean(onPickMany);
  const [sel, setSel] = useState([]); // multi-pick: chosen files in order
  const toggle = (f) => setSel((cur) => (cur.some((x) => x.key === f.key) ? cur.filter((x) => x.key !== f.key) : [...cur, f]));
  const [files, setFiles] = useState(null);
  const [error, setError] = useState("");
  const [uploads, setUploads] = useState([]); // {id, name, pct, error}
  const [filter, setFilter] = useState(kind === "any" ? "all" : kind);
  const [copied, setCopied] = useState("");
  const [drag, setDrag] = useState(false);
  const input = useRef(null);

  const load = useCallback(async () => {
    try { setFiles((await api("/api/admin/media", { token })).files); setError(""); }
    catch (e) { if (e.status === 401) onAuthError?.(); setError(e.message); setFiles([]); }
  }, [token, onAuthError]);
  useEffect(() => { load(); }, [load]);

  const addFiles = async (fileList) => {
    // copy first: the file input is cleared right after this call starts
    const list = Array.from(fileList);
    const pickAfterUpload = !multi && Boolean(onPick) && list.length === 1;
    for (const file of list) {
      const id = `${file.name}-${Date.now()}-${Math.random()}`;
      if (!MEDIA_TYPES[file.type]) { setUploads((u) => [...u, { id, name: file.name, pct: 0, error: "Only photos (JPG, PNG, WebP, GIF) and videos (MP4, WebM, MOV)." }]); continue; }
      if (file.size > MAX_UPLOAD_MB * 1048576) { setUploads((u) => [...u, { id, name: file.name, pct: 0, error: `Too big (${fmtBytes(file.size)}). Max ${MAX_UPLOAD_MB} MB.` }]); continue; }
      setUploads((u) => [...u, { id, name: file.name, pct: 0 }]);
      try {
        const f = await uploadFile(token, file, (pct) => setUploads((u) => u.map((x) => (x.id === id ? { ...x, pct } : x))));
        setUploads((u) => u.filter((x) => x.id !== id));
        setFiles((cur) => [{ ...f, uploaded: new Date().toISOString() }, ...(cur || [])]);
        if (pickAfterUpload) onPick(f.url, f);
        if (multi) setSel((cur) => [...cur, f]);
      } catch (e) {
        if (e.status === 401) onAuthError?.();
        setUploads((u) => u.map((x) => (x.id === id ? { ...x, error: e.message } : x)));
      }
    }
  };

  const remove = async (f) => {
    if (!confirm(`Delete ${f.name}? If it is used on the website, that place will show nothing.`)) return;
    try { await api(`/api/admin/media?key=${encodeURIComponent(f.key)}`, { token, method: "DELETE" }); setFiles((cur) => cur.filter((x) => x.key !== f.key)); }
    catch (e) { setError(e.message); }
  };
  const copy = async (f) => {
    const url = window.location.origin + f.url;
    try { await navigator.clipboard.writeText(url); } catch { window.prompt("Copy this link", url); }
    setCopied(f.key); setTimeout(() => setCopied(""), 1500);
  };

  const shown = (files || []).filter((f) => filter === "all" || (filter === "video" ? isVideo(f.type || f.url) : !isVideo(f.type || f.url)));

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => { e.preventDefault(); setDrag(false); addFiles(e.dataTransfer.files); }}
      className={`rounded-[26px] transition ${drag ? "ring-4 ring-leaf/40" : ""}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => input.current?.click()} className="btn btn-red btn-sm"><PlusIcon className="size-4" /> Upload photos / videos</button>
        <input ref={input} type="file" accept={kind === "video" ? "video/*" : kind === "image" ? "image/*" : ACCEPT} multiple={multi || !onPick} className="hidden" onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
        <span className="text-sm text-ink-2">or drag and drop here · max {MAX_UPLOAD_MB} MB each</span>
        {kind === "any" && (
          <div className="ml-auto flex gap-1 rounded-full bg-mint p-1">
            {[["all", "All"], ["image", "Photos & GIF"], ["video", "Videos"]].map(([k, l]) => (
              <button key={k} type="button" onClick={() => setFilter(k)} className={`rounded-full px-3 py-1 text-sm font-bold ${filter === k ? "bg-white shadow" : "text-ink-2"}`}>{l}</button>
            ))}
          </div>
        )}
      </div>

      {uploads.length > 0 && (
        <ul className="mt-4 grid gap-2">
          {uploads.map((u) => (
            <li key={u.id} className={`rounded-2xl p-3 ${u.error ? "bg-red-50" : "bg-mint"}`}>
              <div className="flex items-center justify-between gap-3 text-sm font-semibold">
                <span className="truncate">{u.name}</span>
                {u.error ? <button type="button" onClick={() => setUploads((x) => x.filter((y) => y.id !== u.id))} aria-label="Dismiss"><CloseIcon className="size-4" /></button> : <span>{u.pct}%</span>}
              </div>
              {u.error ? <p className="mt-1 text-sm text-chilli-dark">{u.error}</p> : (
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white"><div className="h-full rounded-full bg-leaf transition-all" style={{ width: `${u.pct}%` }} /></div>
              )}
            </li>
          ))}
        </ul>
      )}

      {error && <p className="mt-4 whitespace-pre-line rounded-2xl bg-red-50 p-4 font-semibold text-chilli-dark">{error}</p>}

      {files === null ? (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="aspect-square animate-pulse rounded-2xl bg-mint" />)}</div>
      ) : shown.length === 0 && !error ? (
        <p className="mt-6 rounded-2xl border-2 border-dashed border-line p-8 text-center text-ink-2">No files yet. Upload your first photo, GIF or video.</p>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <AnimatePresence initial={false}>
            {shown.map((f) => (
              <motion.li key={f.key} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="group overflow-hidden rounded-2xl bg-white ring-1 ring-line">
                <button type="button" disabled={!onPick && !multi} onClick={() => (multi ? toggle(f) : onPick?.(f.url, f))} aria-pressed={multi ? sel.some((x) => x.key === f.key) : undefined}
                  className={`relative block aspect-square w-full overflow-hidden bg-mint ${onPick || multi ? "cursor-pointer hover:opacity-90" : "cursor-default"} ${multi && sel.some((x) => x.key === f.key) ? "ring-4 ring-inset ring-leaf" : ""}`} aria-label={onPick || multi ? `Choose ${f.name}` : f.name}>
                  <Thumb f={f} />
                  {isVideo(f.type || f.url) && <span className="chip absolute left-2 top-2 bg-ink/80 text-white">▶ Video</span>}
                  {multi && sel.some((x) => x.key === f.key) && <span className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-leaf font-display text-sm font-extrabold text-white shadow">{sel.findIndex((x) => x.key === f.key) + 1}</span>}
                  {onPick && !multi && <span className="absolute inset-x-2 bottom-2 rounded-full bg-white/95 py-1 text-center text-sm font-bold opacity-0 shadow transition group-hover:opacity-100">Choose</span>}
                </button>
                <div className="p-2">
                  <p className="truncate text-sm font-semibold" title={f.name}>{f.name}</p>
                  <p className="text-xs text-ink-2">{fmtBytes(f.size)}</p>
                  {!onPick && !multi && (
                    <div className="mt-2 flex gap-1">
                      <button type="button" onClick={() => copy(f)} className="flex-1 rounded-full bg-mint py-1 text-xs font-bold">{copied === f.key ? <span className="inline-flex items-center gap-1"><CheckIcon className="size-3" /> Copied</span> : "Copy link"}</button>
                      <button type="button" onClick={() => remove(f)} className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-chilli-dark">Delete</button>
                    </div>
                  )}
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
      {multi && (
        <div className="sticky bottom-0 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/95 p-3 shadow-card ring-1 ring-line backdrop-blur">
          <span className="text-sm font-semibold text-ink-2">{sel.length ? `${sel.length} selected — they will be added in this order` : "Tap photos/videos to select. You can choose many."}</span>
          <button type="button" disabled={!sel.length} onClick={() => onPickMany(sel)} className="btn btn-green btn-sm disabled:opacity-40">Add {sel.length || ""} selected</button>
        </div>
      )}
    </div>
  );
}

// Pop-up picker used by banners, product photos and recipes.
export function MediaPicker({ token, open, onClose, onPick, onPickMany, kind = "any", title = "Choose a file", onAuthError }) {
  useEffect(() => {
    if (!open) return;
    const f = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", f);
    return () => document.removeEventListener("keydown", f);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[90] grid place-items-center p-3 sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button className="absolute inset-0 bg-forest/60" aria-label="Close" onClick={onClose} />
          <motion.div role="dialog" aria-modal="true" aria-label={title} initial={{ y: 30, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 20, opacity: 0 }}
            className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-[28px] bg-white p-5 shadow-2xl md:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-2xl font-extrabold">{title}</h2>
              <button type="button" onClick={onClose} className="grid size-10 place-items-center rounded-full border-2 border-line" aria-label="Close"><CloseIcon /></button>
            </div>
            <MediaLibrary token={token} kind={kind} onAuthError={onAuthError}
              onPick={onPickMany ? undefined : (url, f) => { onPick(url, f); onClose(); }}
              onPickMany={onPickMany ? (files) => { onPickMany(files); onClose(); } : undefined} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
