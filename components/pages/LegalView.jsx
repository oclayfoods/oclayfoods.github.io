import PageHero from "../PageHero";
import { SITE, catalog } from "@/lib/site";

const A = ({ href, children }) => <a href={href} className="font-semibold text-leaf underline underline-offset-2">{children}</a>;
const contact = <p><A href={`tel:${SITE.phone}`}>{SITE.phoneText}</A>, <A href={`mailto:${SITE.email}`}>{SITE.email}</A></p>;

export const LEGAL = {
  shipping: {
    title: "Shipping policy",
    body: (
      <>
        <h2>Where we deliver</h2><p>We currently deliver to addresses in Andhra Pradesh and Telangana.</p>
        <h2>Delivery charges</h2><p>Delivery is free on orders of ₹{catalog.shipping.freeAbove} or more. Orders below that have a delivery charge of ₹{catalog.shipping.charge}, shown at checkout before you pay.</p>
        <h2>Delivery time</h2><p>Orders are usually packed within 1 to 2 working days and delivered within 3 to 7 working days, depending on your location. We contact you on the mobile number you give at checkout.</p>
        <h2>Questions</h2>{contact}
      </>
    ),
  },
  refunds: {
    title: "Returns and refunds",
    body: (
      <>
        <p>Food products cannot be returned once opened, for hygiene reasons. If something is wrong with your order, we will make it right.</p>
        <h2>Damaged, wrong or missing items</h2><p>Tell us within 48 hours of delivery with your order number and a photo of the product and packaging. We will send a replacement or give a full refund for the affected item.</p>
        <h2>Cancellations</h2><p>You can cancel an order before it is shipped by calling or WhatsApping us. We refund the full amount.</p>
        <h2>How refunds are paid</h2><p>Approved refunds go back to the original payment method (UPI, card or netbanking) within 5 to 7 working days.</p>
        <h2>Contact</h2>{contact}
      </>
    ),
  },
  terms: {
    title: "Terms and conditions",
    body: (
      <>
        <p>These terms apply to purchases on oclay.co.in, operated by {SITE.legalName} (GSTIN {SITE.gstin}, CIN {SITE.cin}), {SITE.address}.</p>
        <h2>Orders and prices</h2><p>Prices are in Indian rupees and include applicable taxes. An order is confirmed once payment succeeds. We may cancel and fully refund an order if a product is out of stock or a price was shown in error.</p>
        <h2>Payments</h2><p>Payments are processed by Cashfree Payments. We do not store your card, UPI or bank details.</p>
        <h2>Product information</h2><p>We describe products as accurately as we can. Pack images may differ slightly from the product you receive.</p>
        <h2>Governing law</h2><p>These terms are governed by the laws of India. Disputes are subject to the courts of Hyderabad, Telangana.</p>
        <h2>Contact</h2>{contact}
      </>
    ),
  },
  privacy: {
    title: "Privacy policy",
    body: (
      <>
        <p>This policy explains what {SITE.legalName} collects on oclay.co.in and how we use it.</p>
        <h2>What we collect</h2>
        <ul><li>Name, mobile number, email and delivery address when you place an order.</li><li>Payment status and IDs from Cashfree Payments. We never receive your full card or bank details.</li><li>Details you send in the distributor or feedback forms.</li><li>Anonymous usage data through Google Analytics.</li></ul>
        <h2>How we use it</h2><p>To deliver your order, contact you about it, respond to enquiries and improve our products. We do not sell your data.</p>
        <h2>Who we share it with</h2><p>Only services needed to run the site: Cashfree Payments (payments), delivery partners, Cloudflare (hosting), Web3Forms and Google Firebase (forms) and Google Analytics.</p>
        <h2>Your choices</h2><p>Email <A href={`mailto:${SITE.email}`}>{SITE.email}</A> to see, correct or delete your information.</p>
      </>
    ),
  },
};

export default function LegalView({ id }) {
  const page = LEGAL[id];
  return (
    <>
      <PageHero bg="#0D4F26" title={page.title} text={`${SITE.legalName}`} crumbs={[{ label: page.title }]} />
      <article className="container-x max-w-3xl pt-2 text-lg text-ink-2 [&_h2]:mb-2 [&_h2]:mt-8 [&_h2]:text-2xl [&_h2]:font-extrabold [&_h2]:text-ink [&_li]:mt-1 [&_p+p]:mt-3 [&_ul]:list-disc [&_ul]:pl-6">
        {page.body}
      </article>
    </>
  );
}
