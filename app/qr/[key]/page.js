// QR codes printed on packs open /qr/chilli/, /qr/turmeric/, /qr/coriander/. Do not rename.
import { notFound } from "next/navigation";
import QrReportView, { QR_KEYS } from "@/components/pages/QrReportView";
import { getProduct } from "@/lib/site";

export const dynamicParams = false;
export function generateStaticParams() { return Object.keys(QR_KEYS).map((key) => ({ key })); }

export async function generateMetadata({ params }) {
  const { key } = await params;
  const p = getProduct(QR_KEYS[key]);
  return p ? { title: `${p.name} lab report`, robots: { index: false } } : {};
}

export default async function Page({ params }) {
  const { key } = await params;
  const p = getProduct(QR_KEYS[key]);
  if (!p) notFound();
  return <QrReportView product={p} qrKey={key} />;
}
