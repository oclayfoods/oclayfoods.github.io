import ProductDetail from "./ProductDetail";
import ProductCard from "./ProductCard";
import { CookWith } from "./pages/RecipesView";
import { SectionTitle } from "./Reveal";
import { products, SITE } from "@/lib/site";

// Product page body (server component). Separate from page.js so it can be previewed.
export default function ProductPageBody({ product: p }) {
  const related = products.filter((x) => x.slug !== p.slug).slice(0, 3);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `OCLAY ${p.name}`,
    brand: { "@type": "Brand", name: "OCLAY" },
    image: [`${SITE.url}/images/${p.images.pack}-1600.webp`],
    description: p.lede,
    offers: p.variants.map((v) => ({ "@type": "Offer", sku: v.id, name: v.label, price: v.price, priceCurrency: "INR", availability: "https://schema.org/InStock", url: `${SITE.url}/products/${p.slug}/` })),
  };
  return (
    <>
      <ProductDetail product={p} />
      <CookWith slug={p.slug} name={p.name} />
      <section className="container-x py-16 md:py-20">
        <SectionTitle align="left" te="ఇవి కూడా చూడండి" title="You may also like" />
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((r) => <ProductCard key={r.slug} product={r} />)}
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
