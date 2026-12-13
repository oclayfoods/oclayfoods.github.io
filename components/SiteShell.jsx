"use client";

import { AnimatePresence, motion } from "motion/react";
import { usePathname } from "next/navigation";
import { CartProvider, useCart } from "./CartProvider";
import { ContentProvider } from "./ContentProvider";
import Header from "./Header";
import Footer from "./Footer";
import CartDrawer from "./CartDrawer";
import { WhatsAppIcon, CheckIcon } from "./Icons";
import { SITE } from "@/lib/site";

function Toast() {
  const { toast, setToast, setOpen } = useCart();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[80] flex justify-center px-4" role="status" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20 }}
            className="pointer-events-auto flex items-center gap-3 rounded-full bg-ink py-2.5 pl-3 pr-2 text-white shadow-2xl"
          >
            <span className="grid size-7 place-items-center rounded-full bg-leaf"><CheckIcon className="size-4" /></span>
            <span className="text-[0.95rem]">{toast.text}</span>
            <button type="button" className="rounded-full bg-haldi px-3 py-1.5 font-display font-bold text-ink" onClick={() => { setToast(null); setOpen(true); }}>
              View cart
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function SiteShell({ children }) {
  const pathname = usePathname() || "/";
  // the admin page has its own simple layout (no shop header, footer or cart)
  if (pathname.startsWith("/admin")) return <CartProvider><ContentProvider>{children}</ContentProvider></CartProvider>;
  return (
    <CartProvider>
    <ContentProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-haldi focus:px-4 focus:py-2 focus:font-bold">Skip to content</a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <CartDrawer />
      <Toast />
      <a
        href={SITE.whatsapp}
        target="_blank"
        rel="noopener"
        aria-label="Chat with OCLAY on WhatsApp"
        className="fixed bottom-5 right-5 z-40 grid size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_12px_30px_-8px_rgb(0_0_0/0.45)] transition hover:scale-105"
      >
        <WhatsAppIcon className="size-7" />
      </a>
    </ContentProvider>
    </CartProvider>
  );
}
