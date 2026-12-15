"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { img, money } from "@/lib/site";
import { LockIcon, CheckIcon, TruckIcon, CloseIcon, WhatsAppIcon } from "../Icons";
import { DEFAULT_BANNER, DEFAULT_ANNOUNCEMENTS, builtInRecipes } from "@/lib/content";
import { api } from "../admin/adminApi";
import ContentEditor from "../admin/ContentEditor";
import RecipesEditor from "../admin/RecipesEditor";
import PhotosEditor from "../admin/PhotosEditor";
import { DEFAULT_FARM_STEPS } from "@/data/steps";
import MediaLibrary from "../admin/MediaLibrary";

const TOKEN_KEY = "oclay-admin-token";

// draft shape: { shipping: {freeAbove, charge}, variants: { id: {price, mrp, inStock} } } with values as strings for inputs
function toDraft(catalog) {
  const variants = {};
  for (const p of catalog.products) for (const v of p.variants) variants[v.id] = { price: String(v.price), mrp: v.mrp ? String(v.mrp) : "", inStock: v.inStock !== false };
  return { shipping: { freeAbove: String(catalog.shipping.freeAbove), charge: String(catalog.shipping.charge) }, variants };
}

function errorsOf(draft) {
  const e = {};
  const bad = (x) => !/^\d+$/.test(String(x).trim()) || Number(x) < 1 || Number(x) > 100000;
  for (const [id, v] of Object.entries(draft.variants)) {
    if (bad(v.price)) e[`${id}.price`] = "Enter a price";
    else if (v.mrp.trim() && bad(v.mrp)) e[`${id}.mrp`] = "Invalid MRP";
    else if (v.mrp.trim() && Number(v.mrp) < Number(v.price)) e[`${id}.mrp`] = "MRP is less than price";
  }
  if (!/^\d+$/.test(draft.shipping.freeAbove.trim())) e["shipping.freeAbove"] = "Enter an amount";
  if (!/^\d+$/.test(draft.shipping.charge.trim())) e["shipping.charge"] = "Enter an amount";
  return e;
}

function Switch({ on, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}
      className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${on ? "bg-leaf" : "bg-line"}`}>
      <motion.span layout transition={{ type: "spring", stiffness: 500, damping: 30 }} className={`absolute top-1 size-6 rounded-full bg-white shadow ${on ? "right-1" : "left-1"}`} />
    </button>
  );
}

function MoneyInput({ value, onChange, error, placeholder, label, changed }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-bold text-ink-2">{label}</span>
      <span className={`flex items-center rounded-xl border-2 bg-white px-3 transition focus-within:ring-4 ${error ? "border-chilli focus-within:ring-chilli/15" : changed ? "border-haldi focus-within:ring-haldi/30" : "border-line focus-within:border-leaf focus-within:ring-leaf/15"}`}>
        <span className="text-ink-2">₹</span>
        <input inputMode="numeric" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value.replace(/[^\d]/g, ""))}
          className="h-11 w-full min-w-0 bg-transparent pl-1.5 font-display text-lg font-bold outline-none placeholder:font-sans placeholder:text-base placeholder:font-normal" />
      </span>
      {error && <span className="mt-1 block text-xs font-semibold text-chilli">{error}</span>}
    </label>
  );
}

// Make a /pay/ link with a fixed amount to send to a customer on WhatsApp.
function PayLinkTool() {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [phone, setPhone] = useState("");
  const [copied, setCopied] = useState(false);
  const ok = Number(amount) >= 1;
  const url = ok ? `${window.location.origin}/pay/?${new URLSearchParams({ amount, ...(note.trim() ? { note: note.trim() } : {}) })}` : "";
  const text = `Namaste from OCLAY Foods! Please pay ${money(Number(amount))} for your order here: ${url}`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); } catch { window.prompt("Copy this link", url); }
    setCopied(true); setTimeout(() => setCopied(false), 1800);
  };
  const waTo = phone.replace(/\D/g, "").slice(-10);
  return (
    <section className="mt-6 rounded-[26px] bg-white p-5 shadow-card ring-1 ring-black/5 md:p-6">
      <h2 className="flex items-center gap-2 text-2xl font-extrabold"><WhatsAppIcon className="size-6 text-leaf" /> Share a payment link</h2>
      <p className="mt-1 text-ink-2">For WhatsApp or phone orders. The customer opens the link and pays this exact amount with Cashfree.</p>
      <div className="mt-4 grid gap-4 md:grid-cols-[180px_1fr_200px]">
        <MoneyInput label="Amount" value={amount} onChange={setAmount} placeholder="0" />
        <label className="block"><span className="mb-1 block text-xs font-bold text-ink-2">Order details (customer sees this)</span>
          <input value={note} onChange={(e) => setNote(e.target.value.slice(0, 180))} placeholder="e.g. 2 chilli 200 g + delivery" className="h-[48px] w-full rounded-xl border-2 border-line px-3 outline-none focus:border-leaf" /></label>
        <label className="block"><span className="mb-1 block text-xs font-bold text-ink-2">Customer WhatsApp (optional)</span>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="numeric" placeholder="10-digit number" className="h-[48px] w-full rounded-xl border-2 border-line px-3 outline-none focus:border-leaf" /></label>
      </div>
      {ok && (
        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl bg-mint p-3">
          <code className="min-w-0 flex-1 truncate text-sm">{url}</code>
          <button type="button" onClick={copy} className="btn btn-sm btn-outline text-ink">{copied ? "Copied" : "Copy link"}</button>
          <a href={`https://wa.me/${waTo.length === 10 ? "91" + waTo : ""}?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener" className="btn btn-sm btn-green"><WhatsAppIcon className="size-4" /> Send on WhatsApp</a>
        </div>
      )}
    </section>
  );
}

function Login({ onToken }) {
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr("");
    try {
      const { token } = await api("/api/admin/login", { method: "POST", body: { password: pw } });
      sessionStorage.setItem(TOKEN_KEY, token);
      onToken(token);
    } catch (x) { setErr(x.message); } finally { setBusy(false); }
  };
  return (
    <div className="grid min-h-svh place-items-center bg-haldi-soft px-5 py-10">
      <motion.form onSubmit={submit} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm rounded-[30px] bg-white p-7 shadow-card ring-1 ring-black/5">
        <img src="/images/logo/oclay-logo.webp" alt="OCLAY" className="h-12 w-auto" />
        <h1 className="mt-6 text-3xl font-extrabold">Price manager</h1>
        <p className="mt-1 text-ink-2">Log in to change prices, MRP and stock.</p>
        <label className="mt-6 block">
          <span className="field-label">Admin password</span>
          <span className="relative block">
            <input type={show ? "text" : "password"} className="field-input pr-16" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" required autoFocus />
            <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-bold text-leaf">{show ? "Hide" : "Show"}</button>
          </span>
        </label>
        {err && <p role="alert" className="mt-4 whitespace-pre-line rounded-2xl bg-red-50 p-3 text-sm font-semibold text-chilli-dark">{err}</p>}
        <button type="submit" disabled={busy} className="btn btn-red mt-6 w-full disabled:opacity-60"><LockIcon className="size-5" /> {busy ? "Checking…" : "Log in"}</button>
      </motion.form>
    </div>
  );
}

const TABS = [
  { id: "prices", label: "Prices & stock" },
  { id: "content", label: "Banners & sections" },
  { id: "photos", label: "Photos & videos" },
  { id: "recipes", label: "Recipes" },
  { id: "media", label: "Media library" },
];

// Content draft always uses explicit lists so the editor can show them.
function toContentDraft(c) {
  return {
    sections: { ...c.sections },
    banners: c.banners ? c.banners.map((b) => ({ ...b })) : [{ ...DEFAULT_BANNER }],
    announcements: c.announcements ? [...c.announcements] : [...DEFAULT_ANNOUNCEMENTS],
    productImages: { ...(c.productImages || {}) },
    farmSteps: (c.farmSteps || DEFAULT_FARM_STEPS).map((st) => ({ ...st, media: [...(st.media || [])] })),
    media: Object.fromEntries(Object.entries(c.media || {}).map(([k, v]) => [k, [...v]])),
    recipes: (c.recipes || builtInRecipes()).map(({ builtIn, ...r }) => ({ ...r, video: { ...(r.video || { type: "none", src: "" }) }, link: { ...(r.link || { label: "", url: "" }) }, uses: [...(r.uses || [])], ingredients: [...(r.ingredients || [])], steps: [...(r.steps || [])] })),
  };
}
const stripNew = (d) => ({ ...d, recipes: d.recipes.map(({ _new, ...r }) => r) });

export default function AdminView() {
  const [token, setToken] = useState(null);
  const [checked, setChecked] = useState(false);
  const [tab, setTab] = useState("prices");
  const [data, setData] = useState(null);
  const [draft, setDraft] = useState(null);
  const [cData, setCData] = useState(null); // { content, storage, media }
  const [cDraft, setCDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null); // {kind, text}

  useEffect(() => {
    setToken(sessionStorage.getItem(TOKEN_KEY));
    const t = new URLSearchParams(window.location.search).get("tab");
    if (TABS.some((x) => x.id === t)) setTab(t);
    setChecked(true);
  }, []);

  const logout = useCallback((text) => {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken(null); setData(null); setDraft(null); setCData(null); setCDraft(null);
    if (text) setNotice({ kind: "error", text });
  }, []);
  const authError = useCallback(() => logout("Your session ended. Please log in again."), [logout]);

  const load = useCallback(async (t) => {
    try {
      const [d, c] = await Promise.all([api("/api/admin/prices", { token: t }), api("/api/admin/content", { token: t })]);
      setData(d); setDraft(toDraft(d.catalog));
      setCData(c); setCDraft(toContentDraft(c.content));
    } catch (x) {
      if (x.status === 401) logout("Your session ended. Please log in again.");
      else setNotice({ kind: "error", text: x.message });
    }
  }, [logout]);

  useEffect(() => { if (token) load(token); }, [token, load]);

  const original = useMemo(() => (data ? toDraft(data.catalog) : null), [data]);
  const cOriginal = useMemo(() => (cData ? toContentDraft(cData.content) : null), [cData]);
  const errors = useMemo(() => (draft ? errorsOf(draft) : {}), [draft]);
  const changes = useMemo(() => {
    if (!draft || !original) return 0;
    let n = 0;
    for (const id of Object.keys(draft.variants)) for (const k of ["price", "mrp", "inStock"]) if (draft.variants[id][k] !== original.variants[id][k]) n++;
    for (const k of ["freeAbove", "charge"]) if (draft.shipping[k] !== original.shipping[k]) n++;
    return n;
  }, [draft, original]);
  const contentDirty = useMemo(() => Boolean(cDraft && cOriginal && JSON.stringify(stripNew(cDraft)) !== JSON.stringify(stripNew(cOriginal))), [cDraft, cOriginal]);
  const dirty = changes > 0 || contentDirty;

  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  useEffect(() => { if (notice?.kind === "ok") { const t = setTimeout(() => setNotice(null), 4000); return () => clearTimeout(t); } }, [notice]);

  const setV = (id, k, val) => setDraft((d) => ({ ...d, variants: { ...d.variants, [id]: { ...d.variants[id], [k]: val } } }));
  const setS = (k, val) => setDraft((d) => ({ ...d, shipping: { ...d.shipping, [k]: val } }));

  const savePrices = async () => {
    if (Object.keys(errors).length) return setNotice({ kind: "error", text: "Fix the boxes marked in red, then save." });
    setSaving(true);
    try {
      const body = {
        shipping: { freeAbove: Number(draft.shipping.freeAbove), charge: Number(draft.shipping.charge) },
        variants: Object.fromEntries(Object.entries(draft.variants).map(([id, v]) => [id, { price: Number(v.price), mrp: v.mrp.trim() ? Number(v.mrp) : null, inStock: v.inStock }])),
      };
      const d = await api("/api/admin/prices", { token, method: "PUT", body });
      setData(d); setDraft(toDraft(d.catalog));
      setNotice({ kind: "ok", text: "Prices saved. Customers see them within a minute." });
    } catch (x) {
      if (x.status === 401) logout("Your session ended. Log in again. Your changes were not saved.");
      else setNotice({ kind: "error", text: x.message });
    } finally { setSaving(false); }
  };

  const saveContent = async () => {
    setSaving(true);
    try {
      const d = await api("/api/admin/content", { token, method: "PUT", body: stripNew(cDraft) });
      setCData((c) => ({ ...c, content: d.content })); setCDraft(toContentDraft(d.content));
      setNotice({ kind: "ok", text: "Saved. The website shows the changes within a minute." });
    } catch (x) {
      if (x.status === 401) logout("Your session ended. Log in again. Your changes were not saved.");
      else setNotice({ kind: "error", text: x.message });
    } finally { setSaving(false); }
  };

  if (!checked) return null;
  if (!token) return <><Login onToken={(t) => { setNotice(null); setToken(t); }} />{notice && <Notice notice={notice} onClose={() => setNotice(null)} />}</>;

  const updated = data?.catalog?.updatedAt ? new Date(data.catalog.updatedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }) : null;
  const cUpdated = cData?.content?.updatedAt ? new Date(cData.content.updatedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }) : null;
  const onPrices = tab === "prices";
  const showBar = onPrices ? changes > 0 : tab !== "media" && contentDirty;
  const switchTab = (id) => { setTab(id); window.history.replaceState(null, "", `?tab=${id}`); window.scrollTo({ top: 0 }); };

  return (
    <div className="min-h-svh bg-[#F6F8F5] pb-32">
      <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
        <div className="container-x flex h-16 items-center gap-4">
          <img src="/images/logo/oclay-logo.webp" alt="OCLAY" className="h-9 w-auto" />
          <span className="hidden font-display text-lg font-bold sm:block">Admin</span>
          <a href="/" target="_blank" rel="noopener" className="ml-auto text-sm font-bold text-leaf hover:underline">View website</a>
          <button type="button" onClick={() => (dirty && !confirm("You have unsaved changes. Log out anyway?") ? null : logout())} className="btn btn-sm btn-outline text-ink">Log out</button>
        </div>
        <nav className="container-x no-scrollbar flex gap-1 overflow-x-auto pb-2" aria-label="Admin sections">
          {TABS.map((t) => {
            const dot = (t.id === "prices" && changes > 0) || ((t.id === "content" || t.id === "recipes" || t.id === "photos") && contentDirty);
            return (
              <button key={t.id} type="button" onClick={() => switchTab(t.id)} aria-current={tab === t.id ? "page" : undefined}
                className={`relative shrink-0 rounded-full px-4 py-2 font-display font-bold transition ${tab === t.id ? "bg-chilli text-white" : "text-ink-2 hover:bg-mint"}`}>
                {t.label}{dot && <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-haldi" aria-label="unsaved" />}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="container-x pt-8">
        <div>
          <h1 className="text-4xl font-extrabold">{TABS.find((t) => t.id === tab).label}</h1>
          <p className="mt-1 text-ink-2">
            {onPrices ? (updated ? `Last saved ${updated}` : "Showing the default prices. Nothing saved yet.")
              : tab === "media" ? "Upload photos, GIFs and videos, then use them in banners, products and recipes."
              : cUpdated ? `Last saved ${cUpdated}` : "Showing the built-in website content. Nothing saved yet."}
          </p>
        </div>

        {data && !data.storage && (
          <p className="mt-5 rounded-2xl bg-red-50 p-4 font-semibold text-chilli-dark">Storage is not connected, so saving will fail. In Cloudflare, add a KV namespace binding named <b>PRICING</b> (see README).</p>
        )}
        {cData && !cData.media && tab !== "prices" && (
          <p className="mt-5 rounded-2xl bg-red-50 p-4 font-semibold text-chilli-dark">File storage is not connected, so uploads will fail. In Cloudflare, add an R2 bucket binding named <b>MEDIA</b> (see README).</p>
        )}

        {!draft || !cDraft ? (
          <div className="mt-10 grid gap-4">{[0, 1, 2].map((i) => <div key={i} className="h-40 animate-pulse rounded-[26px] bg-white" />)}</div>
        ) : tab === "content" ? (
          <ContentEditor draft={cDraft} setDraft={setCDraft} token={token} onAuthError={authError} />
        ) : tab === "photos" ? (
          <PhotosEditor draft={cDraft} setDraft={setCDraft} token={token} onAuthError={authError} />
        ) : tab === "recipes" ? (
          <RecipesEditor draft={cDraft} setDraft={setCDraft} token={token} onAuthError={authError} />
        ) : tab === "media" ? (
          <section className="mt-6 rounded-[26px] bg-white p-5 shadow-card ring-1 ring-black/5 md:p-6">
            <MediaLibrary token={token} onAuthError={authError} />
          </section>
        ) : (
          <>
            <PayLinkTool />
            <section className="mt-6 rounded-[26px] bg-white p-5 shadow-card ring-1 ring-black/5 md:p-6">
              <h2 className="flex items-center gap-2 text-2xl font-extrabold"><TruckIcon className="size-6 text-leaf" /> Delivery</h2>
              <div className="mt-4 grid max-w-xl gap-4 sm:grid-cols-2">
                <MoneyInput label="Free delivery on orders above" value={draft.shipping.freeAbove} onChange={(v) => setS("freeAbove", v)} error={errors["shipping.freeAbove"]} changed={draft.shipping.freeAbove !== original.shipping.freeAbove} />
                <MoneyInput label="Delivery charge below that" value={draft.shipping.charge} onChange={(v) => setS("charge", v)} error={errors["shipping.charge"]} changed={draft.shipping.charge !== original.shipping.charge} />
              </div>
            </section>

            <div className="mt-6 grid gap-5 lg:grid-cols-2">
              {data.catalog.products.map((p) => (
                <section key={p.slug} className="rounded-[26px] bg-white p-5 shadow-card ring-1 ring-black/5 md:p-6">
                  <div className="flex items-center gap-4">
                    <img src={cDraft.productImages[p.slug] || img(p.images.pack)} alt="" className="size-16 rounded-2xl object-cover" style={{ background: p.tint }} />
                    <div>
                      <p className="font-display text-sm font-semibold" style={{ color: p.accent }} lang="te">{p.te}</p>
                      <h2 className="text-2xl font-extrabold leading-tight">{p.name}</h2>
                    </div>
                  </div>
                  <div className="mt-4 grid gap-3">
                    {p.variants.map((v) => {
                      const d = draft.variants[v.id];
                      const o = original.variants[v.id];
                      const def = data.defaults.products.find((x) => x.slug === p.slug).variants.find((x) => x.id === v.id);
                      const off = d.mrp && Number(d.mrp) > Number(d.price) && Number(d.price) > 0 ? Math.round(((Number(d.mrp) - Number(d.price)) / Number(d.mrp)) * 100) : 0;
                      return (
                        <div key={v.id} className={`grid grid-cols-2 items-end gap-3 rounded-2xl p-3 sm:grid-cols-[80px_1fr_1fr_auto] ${d.inStock ? "bg-mint/60" : "bg-red-50"}`}>
                          <div className="col-span-2 flex items-center justify-between sm:col-span-1 sm:block">
                            <p className="font-display text-xl font-extrabold">{v.label}</p>
                            <p className="text-xs text-ink-2">Default {money(def.price)}</p>
                          </div>
                          <MoneyInput label="Selling price" value={d.price} onChange={(x) => setV(v.id, "price", x)} error={errors[`${v.id}.price`]} changed={d.price !== o.price} />
                          <MoneyInput label={off ? `MRP (${off}% off)` : "MRP (optional)"} placeholder="None" value={d.mrp} onChange={(x) => setV(v.id, "mrp", x)} error={errors[`${v.id}.mrp`]} changed={d.mrp !== o.mrp} />
                          <div className="col-span-2 flex items-center justify-between gap-2 sm:col-span-1 sm:flex-col sm:items-center sm:justify-end sm:pb-1.5">
                            <span className={`text-xs font-bold ${d.inStock ? "text-leaf" : "text-chilli"}`}>{d.inStock ? "In stock" : "Out of stock"}</span>
                            <Switch on={d.inStock} onChange={(x) => setV(v.id, "inStock", x)} label={`${p.name} ${v.label} in stock`} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          </>
        )}
      </main>

      <AnimatePresence>
        {showBar && (
          <motion.div initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100 }} transition={{ type: "spring", stiffness: 300, damping: 30 }} className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 backdrop-blur">
            <div className="container-x flex flex-wrap items-center gap-3 py-4">
              <p className="font-display text-lg font-bold">{onPrices ? `${changes} price change${changes > 1 ? "s" : ""} not saved` : "Website changes not saved"}</p>
              <button type="button" onClick={() => (onPrices ? setDraft(original) : setCDraft(cOriginal))} className="btn btn-sm btn-outline ml-auto text-ink">Discard</button>
              <button type="button" onClick={onPrices ? savePrices : saveContent} disabled={saving} className="btn btn-red disabled:opacity-60">{saving ? "Saving…" : onPrices ? "Save prices" : "Save changes"}</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {notice && <Notice notice={notice} onClose={() => setNotice(null)} raised={showBar} />}
    </div>
  );
}

function Notice({ notice, onClose, raised }) {
  return (
    <motion.div role={notice.kind === "ok" ? "status" : "alert"} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      className={`fixed inset-x-4 z-50 mx-auto flex max-w-lg items-start gap-3 rounded-2xl p-4 text-white shadow-2xl ${raised ? "bottom-24" : "bottom-5"} ${notice.kind === "ok" ? "bg-forest" : "bg-chilli-dark"}`}>
      {notice.kind === "ok" && <CheckIcon className="mt-0.5 size-5 shrink-0" />}
      <p className="flex-1 whitespace-pre-line font-semibold">{notice.text}</p>
      <button type="button" onClick={onClose} aria-label="Close message"><CloseIcon className="size-5" /></button>
    </motion.div>
  );
}
