"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { useCart } from "../CartProvider";
import { PENDING_KEY } from "@/lib/cashfree-client";
import { money, SITE } from "@/lib/site";
import { CheckIcon, CloseIcon, ClockIcon, WhatsAppIcon } from "../Icons";
import { Chilli, Leaf } from "../Decor";

// Customers land here from Cashfree: /order-status/?order_id=OC261212-ABCDE
export default function OrderStatusView() {
  const { clear } = useCart();
  const [orderId, setOrderId] = useState("");
  const [state, setState] = useState({ kind: "loading" });

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("order_id") || "";
    setOrderId(id);
    if (!id) { setState({ kind: "error", text: "No order number in the link." }); return; }
    let tries = 0, timer;
    const check = async () => {
      try {
        const r = await fetch(`/api/order-status?order_id=${encodeURIComponent(id)}`, { cache: "no-store" });
        const isJson = (r.headers.get("content-type") || "").includes("json");
        const d = isJson ? await r.json() : {};
        if (!r.ok || !isJson) throw new Error(d.error || "Could not check the payment right now.");
        if (d.paid) {
          setState({ kind: "paid", amount: d.amount });
          try {
            const pending = JSON.parse(localStorage.getItem(PENDING_KEY) || "null");
            if (id.startsWith("OC") && (!pending || pending.orderId === id)) clear();
            localStorage.removeItem(PENDING_KEY);
          } catch {}
        } else if (d.status === "ACTIVE" && tries < 3) {
          // banks sometimes confirm a few seconds late
          tries += 1;
          setState({ kind: "checking" });
          timer = setTimeout(check, 3000);
        } else {
          setState({ kind: d.status === "ACTIVE" ? "unpaid" : "expired", amount: d.amount });
        }
      } catch (e) { setState({ kind: "error", text: e.message }); }
    };
    check();
    return () => clearTimeout(timer);
  }, [clear]);

  const direct = orderId.startsWith("OP");
  const retryHref = direct ? "/pay/" : "/checkout/";
  const k = state.kind;

  return (
    <section className="container-x py-14 md:py-24">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="relative mx-auto max-w-xl overflow-hidden rounded-[34px] bg-white p-8 text-center shadow-card ring-1 ring-black/5 md:p-12">
        <Chilli className="pointer-events-none absolute -right-6 -top-4 w-24 rotate-12 opacity-80" />
        <Leaf className="pointer-events-none absolute -bottom-3 -left-3 w-14" />

        {(k === "loading" || k === "checking") && (
          <>
            <span className="mx-auto block size-16 animate-spin rounded-full border-[6px] border-haldi-soft border-t-chilli" />
            <h1 className="mt-6 text-3xl font-extrabold">Checking your payment…</h1>
            <p className="mt-2 text-ink-2">Please wait a few seconds. Do not close this page.</p>
          </>
        )}

        {k === "paid" && (
          <>
            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 12 }} className="mx-auto grid size-20 place-items-center rounded-full bg-leaf text-white">
              <CheckIcon className="size-10" />
            </motion.span>
            <p className="eyebrow-te mt-5 text-xl text-leaf" lang="te">ధన్యవాదాలు!</p>
            <h1 className="text-4xl font-extrabold">{direct ? "Payment received" : "Your order is placed"}</h1>
            <p className="mt-3 text-lg text-ink-2">{money(state.amount)} paid. Order number <strong className="text-ink">{orderId}</strong></p>
            <p className="mt-2 text-ink-2">{direct ? "Thank you. Our team will confirm on WhatsApp." : "We will call or WhatsApp you to confirm delivery."}</p>
            <Link href="/products/" className="btn btn-red mt-8">Continue shopping</Link>
          </>
        )}

        {(k === "unpaid" || k === "expired") && (
          <>
            <span className="mx-auto grid size-20 place-items-center rounded-full bg-haldi text-ink"><ClockIcon className="size-10" /></span>
            <h1 className="mt-6 text-3xl font-extrabold">{k === "expired" ? "This payment link has expired" : "Payment not completed"}</h1>
            <p className="mt-3 text-ink-2">No money was taken for order <strong className="text-ink">{orderId}</strong>. If money was debited from your account, it is usually updated within 15 minutes, or refunded by your bank automatically.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href={retryHref} className="btn btn-red">Try again</Link>
              <a href={`${SITE.whatsapp}?text=${encodeURIComponent(`Hi OCLAY, my payment for order ${orderId} did not complete.`)}`} target="_blank" rel="noopener" className="btn btn-outline text-ink"><WhatsAppIcon className="size-5" /> Get help</a>
            </div>
          </>
        )}

        {k === "error" && (
          <>
            <span className="mx-auto grid size-20 place-items-center rounded-full bg-red-50 text-chilli"><CloseIcon className="size-10" /></span>
            <h1 className="mt-6 text-3xl font-extrabold">We could not check this payment</h1>
            <p className="mt-3 text-ink-2">{state.text}</p>
            {orderId && <p className="mt-2 text-ink-2">Order number <strong className="text-ink">{orderId}</strong></p>}
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={() => window.location.reload()} className="btn btn-red">Check again</button>
              <a href={`${SITE.whatsapp}?text=${encodeURIComponent(`Hi OCLAY, please check my payment for order ${orderId}.`)}`} target="_blank" rel="noopener" className="btn btn-outline text-ink"><WhatsAppIcon className="size-5" /> WhatsApp us</a>
            </div>
          </>
        )}
      </motion.div>
    </section>
  );
}
