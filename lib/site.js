import catalog from "../data/products.json";

export const SITE = {
  name: "OCLAY Foods",
  url: "https://oclay.co.in",
  phone: "+918121955493",
  phoneText: "+91 81219 55493",
  email: "info@oclay.co.in",
  whatsapp: "https://wa.me/918121955493",
  instagram: "https://www.instagram.com/oclay_foods/",
  facebook: "https://www.facebook.com/oclayfoods/",
  address: "H No. 3-14, Nizampet, Ward 10, Near Canara Bank, Bachupally, Medchal-Malkajgiri, Telangana 500090",
  legalName: "OCLAY Foods Pvt. Ltd.",
  gstin: "36AAFCO0086L1Z7",
  cin: "U46900TS2026PTC209231",
};

export const NAV = [
  { href: "/", label: "Home" },
  { href: "/products/", label: "Products" },
  { href: "/lab-reports/", label: "Lab reports" },
  { href: "/recipes/", label: "Recipes" },
  { href: "/about/", label: "About" },
  { href: "/distributors/", label: "Distributors" },
  { href: "/contact/", label: "Contact" },
];

export const CATEGORIES = [
  { id: "all", label: "All products" },
  { id: "powders", label: "Spice powders" },
  { id: "masalas", label: "Masalas" },
  { id: "pastes", label: "Pastes" },
];

export { catalog };
export const products = catalog.products;
export const getProduct = (slug) => products.find((p) => p.slug === slug);
export const fromPrice = (p) => Math.min(...p.variants.map((v) => v.price));

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
export const money = (n) => inr.format(n);

// image helper: base like "products/chilli-powder" -> sizes
export const img = (base, size = 800) => `/images/${base}-${size}.webp`;
