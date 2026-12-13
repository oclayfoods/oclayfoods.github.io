import Link from "next/link";
import { SITE, products } from "@/lib/site";
import { WhatsAppIcon, InstagramIcon, FacebookIcon, PhoneIcon, MailIcon, PinIcon, LockIcon } from "./Icons";
import { Leaf, Chilli } from "./Decor";

export default function Footer() {
  return (
    <footer className="wave-top relative mt-24 bg-forest text-white/80">
      <Chilli className="pointer-events-none absolute -top-10 right-[8%] w-28 rotate-12 opacity-90" />
      <Leaf className="pointer-events-none absolute -top-8 left-[6%] w-14 -rotate-12" color="#2F9E44" />
      <div className="container-x pt-16 pb-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <img src="/images/logo/oclay-logo-white.png" alt="OCLAY" width="600" height="223" className="h-14 w-auto" />
            <p className="mt-4 max-w-sm">Spices and masalas from {SITE.legalName}, Hyderabad. Lab-tested batches, packed for homes across Andhra Pradesh and Telangana.</p>
            <div className="mt-5 flex gap-2">
              {[
                { href: SITE.whatsapp, label: "WhatsApp", icon: <WhatsAppIcon className="size-5" /> },
                { href: SITE.instagram, label: "Instagram", icon: <InstagramIcon /> },
                { href: SITE.facebook, label: "Facebook", icon: <FacebookIcon /> },
              ].map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener" aria-label={s.label} className="grid size-11 place-items-center rounded-full bg-white/10 transition hover:bg-haldi hover:text-ink">
                  {s.icon}
                </a>
              ))}
            </div>
          </div>
          <div>
            <h3 className="mb-4 text-xl font-bold text-white">Products</h3>
            <ul className="grid gap-2">
              {products.map((p) => (
                <li key={p.slug}><Link className="hover:text-haldi" href={`/products/${p.slug}/`}>{p.name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-4 text-xl font-bold text-white">Company</h3>
            <ul className="grid gap-2">
              <li><Link className="hover:text-haldi" href="/about/">About OCLAY</Link></li>
              <li><Link className="hover:text-haldi" href="/lab-reports/">Lab reports</Link></li>
              <li><Link className="hover:text-haldi" href="/recipes/">Recipes</Link></li>
              <li><Link className="hover:text-haldi" href="/distributors/">Become a distributor</Link></li>
              <li><Link className="hover:text-haldi" href="/pay/">Pay online</Link></li>
              <li><Link className="hover:text-haldi" href="/shipping/">Shipping policy</Link></li>
              <li><Link className="hover:text-haldi" href="/refunds/">Returns and refunds</Link></li>
              <li><Link className="hover:text-haldi" href="/terms/">Terms</Link></li>
              <li><Link className="hover:text-haldi" href="/privacy/">Privacy</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="mb-4 text-xl font-bold text-white">Get in touch</h3>
            <ul className="grid gap-3">
              <li><a className="flex gap-3 hover:text-haldi" href={`tel:${SITE.phone}`}><PhoneIcon className="mt-0.5 size-5 shrink-0" />{SITE.phoneText}</a></li>
              <li><a className="flex gap-3 hover:text-haldi" href={`mailto:${SITE.email}`}><MailIcon className="mt-0.5 size-5 shrink-0" />{SITE.email}</a></li>
              <li className="flex gap-3"><PinIcon className="mt-0.5 size-5 shrink-0" /><address className="not-italic">{SITE.address}</address></li>
            </ul>
          </div>
        </div>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6 text-sm">
          <p>© {new Date().getFullYear()} {SITE.legalName} GSTIN {SITE.gstin}. CIN {SITE.cin}.</p>
          <p className="flex items-center gap-2"><LockIcon className="size-4" /> Secure payments by Cashfree: UPI, cards, netbanking</p>
        </div>
      </div>
    </footer>
  );
}
