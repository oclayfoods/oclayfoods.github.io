import Link from "next/link";
import PageHero from "../PageHero";
import { DocIcon } from "../Icons";

export const QR_KEYS = { chilli: "chilli-powder", turmeric: "turmeric-powder", coriander: "coriander-powder" };

export default function QrReportView({ product: p, qrKey }) {
  return (
    <>
      <PageHero bg={p.accent} te={p.te} title={`${p.name} lab report`} text="Thank you for choosing OCLAY. This is the current laboratory test report for this product." crumbs={[{ label: "Lab reports", href: "/lab-reports/" }, { label: p.name }]}>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={p.labReport} target="_blank" rel="noopener" className="btn btn-white"><DocIcon className="size-5" /> Open full report</a>
          <a href={`/qr/${qrKey}-feedback/`} className="btn btn-outline text-white">Rate this product</a>
          <Link href={`/products/${p.slug}/`} className="btn btn-outline text-white">Buy again</Link>
        </div>
      </PageHero>
      <section className="container-x pt-2">
        <iframe src={p.labReport} title={`OCLAY ${p.name} lab test report`} className="h-[80vh] max-h-[900px] w-full rounded-[28px] border-0 bg-white shadow-card ring-1 ring-black/5" />
      </section>
    </>
  );
}
