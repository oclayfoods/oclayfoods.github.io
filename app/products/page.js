import PageHero from "@/components/PageHero";
import ProductShowcase from "@/components/ProductShowcase";

export const metadata = {
  title: "Products",
  description: "Shop OCLAY chilli, turmeric and coriander powder, garam masala, chicken masala and ginger garlic paste. Lab-tested and delivered across Andhra Pradesh and Telangana.",
  alternates: { canonical: "/products/" },
};

export default function ProductsPage() {
  return (
    <>
      <PageHero te="మా ఉత్పత్తులు" title="Our products" text="Lab-tested spices, masalas and pastes for everyday Telugu cooking." crumbs={[{ label: "Products" }]} />
      <section className="container-x pt-6"><ProductShowcase /></section>
    </>
  );
}
