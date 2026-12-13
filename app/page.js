import HeroSlider from "@/components/home/HeroSlider";
import TrustStrip from "@/components/home/TrustStrip";
import ProductShowcase from "@/components/ProductShowcase";
import { SectionTitle } from "@/components/Reveal";
import { HomeSection } from "@/components/ContentProvider";
import { BrandBanner, LabScan, FarmToKitchen, RecipesStrip, DualCTA, PromiseBand } from "@/components/home/HomeSections";

// Each section can be switched on/off in the admin page (Banners & sections).
export default function HomePage() {
  return (
    <>
      <HomeSection id="hero"><HeroSlider /></HomeSection>
      <HomeSection id="trust"><TrustStrip /></HomeSection>
      <HomeSection id="products">
        <section className="container-x pt-20 md:pt-28" id="shop">
          <SectionTitle te="మీకు నచ్చే రుచులు" title="Products you will love" text="Six everyday essentials for Telugu kitchens. Pick a pack size and add to cart." />
          <div className="mt-10"><ProductShowcase /></div>
        </section>
      </HomeSection>
      <HomeSection id="banner"><BrandBanner /></HomeSection>
      <HomeSection id="lab"><LabScan /></HomeSection>
      <HomeSection id="farm"><FarmToKitchen /></HomeSection>
      <HomeSection id="promise"><PromiseBand /></HomeSection>
      <HomeSection id="recipes"><RecipesStrip /></HomeSection>
      <HomeSection id="cta"><DualCTA /></HomeSection>
    </>
  );
}
