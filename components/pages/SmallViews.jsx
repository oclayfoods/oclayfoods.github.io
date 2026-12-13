"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { CheckIcon } from "../Icons";
import { Chilli, Leaf } from "../Decor";

function CenterCard({ children }) {
  return (
    <section className="container-x py-16 md:py-24">
      <motion.div initial={{ opacity: 0, y: 24, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="relative mx-auto max-w-xl overflow-hidden rounded-[34px] bg-white p-8 text-center shadow-card ring-1 ring-black/5 md:p-12">
        <Chilli className="pointer-events-none absolute -right-6 -top-4 w-24 rotate-12 opacity-80" />
        <Leaf className="pointer-events-none absolute -bottom-3 -left-3 w-14" />
        {children}
      </motion.div>
    </section>
  );
}

const Badge = () => (
  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 12, delay: 0.15 }} className="mx-auto grid size-20 place-items-center rounded-full bg-leaf text-white">
    <CheckIcon className="size-10" />
  </motion.span>
);

export function ThanksView() {
  return (
    <CenterCard>
      <Badge />
      <h1 className="mt-6 text-4xl font-extrabold">Thank you for your feedback</h1>
      <p className="mt-3 text-lg text-ink-2">Every review helps us make OCLAY better.</p>
      <Link href="/" className="btn btn-red mt-8">Back to OCLAY</Link>
    </CenterCard>
  );
}

export function NotFoundView() {
  return (
    <CenterCard>
      <p className="font-display text-7xl font-extrabold text-chilli">404</p>
      <h1 className="mt-2 text-4xl font-extrabold">Page not found</h1>
      <p className="mt-3 text-lg text-ink-2">The page you opened does not exist or has moved.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/products/" className="btn btn-red">Shop products</Link>
        <Link href="/" className="btn btn-outline text-ink">Home</Link>
      </div>
    </CenterCard>
  );
}
