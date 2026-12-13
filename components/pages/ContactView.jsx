import PageHero from "../PageHero";
import Reveal from "../Reveal";
import { SITE } from "@/lib/site";
import { PhoneIcon, MailIcon, PinIcon, WhatsAppIcon, LockIcon } from "../Icons";

export default function ContactView() {
  const cards = [
    { icon: <WhatsAppIcon className="size-7" />, title: "WhatsApp", value: SITE.phoneText, href: SITE.whatsapp, bg: "bg-[#25D366]", ext: true },
    { icon: <PhoneIcon className="size-7" />, title: "Call us", value: SITE.phoneText, href: `tel:${SITE.phone}`, bg: "bg-chilli" },
    { icon: <MailIcon className="size-7" />, title: "Email", value: SITE.email, href: `mailto:${SITE.email}`, bg: "bg-haldi text-ink" },
    { icon: <LockIcon className="size-7" />, title: "Pay online", value: "UPI, card, netbanking", href: "/pay/", bg: "bg-forest" },
  ];
  return (
    <>
      <PageHero bg="#0D4F26" te="మమ్మల్ని సంప్రదించండి" title="Contact us" text="Questions about an order, a product or distribution? We usually reply the same day." crumbs={[{ label: "Contact" }]} />
      <section className="container-x pt-4">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c, i) => (
            <Reveal key={c.title} delay={i * 0.08}>
              <a href={c.href} target={c.ext ? "_blank" : undefined} rel={c.ext ? "noopener" : undefined} className="block rounded-[28px] bg-white p-6 shadow-card ring-1 ring-black/5 transition hover:-translate-y-1">
                <span className={`grid size-14 place-items-center rounded-2xl text-white ${c.bg}`}>{c.icon}</span>
                <h2 className="mt-4 text-2xl font-extrabold">{c.title}</h2>
                <p className="mt-1 text-lg font-semibold text-ink-2">{c.value}</p>
              </a>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-8 grid overflow-hidden rounded-[30px] bg-white shadow-card ring-1 ring-black/5 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="p-6 md:p-8">
            <span className="grid size-14 place-items-center rounded-2xl bg-leaf text-white"><PinIcon className="size-7" /></span>
            <h2 className="mt-4 text-2xl font-extrabold">Office</h2>
            <address className="mt-2 text-lg not-italic text-ink-2">{SITE.legalName}<br />{SITE.address}</address>
            <p className="mt-4 text-sm text-ink-2">GSTIN {SITE.gstin}<br />CIN {SITE.cin}</p>
          </div>
          <iframe
            title="OCLAY Foods office on Google Maps"
            src={`https://www.google.com/maps?q=${encodeURIComponent("Nizampet Bachupally Hyderabad 500090")}&output=embed`}
            className="h-80 w-full border-0 lg:h-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </Reveal>
      </section>
    </>
  );
}
