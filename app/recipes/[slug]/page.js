import { notFound } from "next/navigation";
import { RecipeDetail } from "@/components/pages/RecipesView";
import recipes, { getRecipe } from "@/data/recipes";
import { builtInRecipes } from "@/lib/content";

export const dynamicParams = false;
export function generateStaticParams() { return recipes.map((r) => ({ slug: r.slug })); }

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const r = getRecipe(slug);
  if (!r) return {};
  return { title: `${r.title} recipe (${r.te})`, description: r.intro, alternates: { canonical: `/recipes/${r.slug}/` }, openGraph: { images: [`/images/${r.image}-1600.webp`] } };
}

export default async function Page({ params }) {
  const { slug } = await params;
  const fallback = builtInRecipes().find((r) => r.slug === slug);
  if (!fallback) notFound();
  return <RecipeDetail slug={slug} fallback={fallback} />;
}
