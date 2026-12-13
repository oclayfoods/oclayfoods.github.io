import { notFound } from "next/navigation";
import ProductPageBody from "@/components/ProductPageBody";
import { products, getProduct, fromPrice } from "@/lib/site";

export const dynamicParams = false;
export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) return {};
  return {
    title: `${p.name} (${p.te}) | Buy online from ₹${fromPrice(p)}`,
    description: `${p.lede} Lab-tested. Delivery across Andhra Pradesh and Telangana.`,
    alternates: { canonical: `/products/${p.slug}/` },
    openGraph: { images: [`/images/${p.images.pack}-1600.webp`] },
  };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) notFound();
  return <ProductPageBody product={p} />;
}
