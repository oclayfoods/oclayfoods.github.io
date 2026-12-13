import Script from "next/script";
import SiteShell from "@/components/SiteShell";
import { SITE } from "@/lib/site";
import "./globals.css";

// Fonts load in the visitor's browser from Google Fonts (no download needed while building).
const FONTS_URL = "https://fonts.googleapis.com/css2?family=Baloo+Tammudu+2:wght@500..800&family=Hind+Guntur:wght@400;500;600;700&display=swap";

export const metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "OCLAY Foods | Lab-tested spices and masalas", template: "%s | OCLAY Foods" },
  description: "Buy lab-tested chilli, turmeric and coriander powder, masalas and ginger garlic paste from OCLAY Foods, Hyderabad. Delivery across Andhra Pradesh and Telangana.",
  manifest: "/manifest.json",
  icons: { icon: "/images/logo/icon-32.png", apple: "/images/logo/icon-180.png" },
  openGraph: { siteName: "OCLAY Foods", type: "website", images: ["/images/banner/banner-1600.webp"] },
  twitter: { card: "summary_large_image" },
};

export const viewport = { themeColor: "#d92d20" };

const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE.legalName,
  url: SITE.url,
  logo: `${SITE.url}/images/logo/oclay-logo.png`,
  email: SITE.email,
  telephone: SITE.phone,
  sameAs: [SITE.instagram, SITE.facebook],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={FONTS_URL} />
      </head>
      <body>
        <SiteShell>{children}</SiteShell>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
        <Script src="https://www.googletagmanager.com/gtag/js?id=G-RHBXC3E26G" strategy="afterInteractive" />
        <Script id="ga" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-RHBXC3E26G');`}
        </Script>
      </body>
    </html>
  );
}
