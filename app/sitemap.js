import { products, SITE } from "@/lib/site";
import recipes from "@/data/recipes";

export const dynamic = "force-static";

export default function sitemap() {
  const pages = ["", "products/", "lab-reports/", "recipes/", "about/", "distributors/", "contact/", "pay/", "shipping/", "refunds/", "terms/", "privacy/"];
  const now = new Date();
  return [
    ...pages.map((p) => ({ url: `${SITE.url}/${p}`, lastModified: now })),
    ...products.map((p) => ({ url: `${SITE.url}/products/${p.slug}/`, lastModified: now })),
    ...recipes.map((r) => ({ url: `${SITE.url}/recipes/${r.slug}/`, lastModified: now })),
  ];
}
