import heroAsset from "@/assets/hero.asset.json";
import p0 from "@/assets/product-0.asset.json";
import p1 from "@/assets/product-1.asset.json";
import p2 from "@/assets/product-2.asset.json";
import p3 from "@/assets/product-3.asset.json";
import p4 from "@/assets/product-4.asset.json";
import p5 from "@/assets/product-5.asset.json";
import p6 from "@/assets/product-6.asset.json";
import p7 from "@/assets/product-7.asset.json";
import pro0 from "@/assets/pro-0.asset.json";
import pro1 from "@/assets/pro-1.asset.json";
import pro2 from "@/assets/pro-2.asset.json";
import pro3 from "@/assets/pro-3.asset.json";
import pro4 from "@/assets/pro-4.asset.json";
import pro5 from "@/assets/pro-5.asset.json";

export const heroImage = heroAsset.url;
export const categories = [
  { name: "Lashes", image: p0.url },
  { name: "Hair", image: p2.url },
  { name: "Nails", image: p1.url },
  { name: "Polish", image: p4.url },
  { name: "Spa", image: p7.url },
] as const;
export type Category = (typeof categories)[number]["name"];
export type CategoryFilter = Category | "All";
export type Product = {
  id: string;
  name: string;
  brand: string;
  price: number;
  category: Category;
  image: string;
  rating: number;
  reviews: number;
  badge?: "New" | "Bestseller";
};
export const products: Product[] = [
  {
    id: "lash-kit",
    name: "Magnetic Lash Kit",
    brand: "Luxe Lash Co.",
    price: 29,
    category: "Lashes",
    image: p0.url,
    rating: 4.9,
    reviews: 128,
    badge: "Bestseller",
  },
  {
    id: "almond-nails",
    name: "Press-On Almond Nails, 24 pack",
    brand: "Polished by Nia",
    price: 14,
    category: "Nails",
    image: p1.url,
    rating: 4.8,
    reviews: 96,
    badge: "New",
  },
  {
    id: "silk-bonnet",
    name: "Silk Bonnet",
    brand: "Crown & Silk",
    price: 18,
    category: "Hair",
    image: p2.url,
    rating: 4.9,
    reviews: 214,
  },
  {
    id: "bath-soak",
    name: "Lavender Bath Soak",
    brand: "Slow Sunday",
    price: 22,
    category: "Spa",
    image: p3.url,
    rating: 4.8,
    reviews: 73,
  },
  {
    id: "gel-set",
    name: "Gel Polish Starter Set",
    brand: "The Color Edit",
    price: 39,
    category: "Polish",
    image: p4.url,
    rating: 4.7,
    reviews: 182,
    badge: "Bestseller",
  },
  {
    id: "hair-mask",
    name: "Deep Hydration Hair Mask",
    brand: "Crown & Silk",
    price: 26,
    category: "Hair",
    image: p5.url,
    rating: 4.8,
    reviews: 87,
    badge: "New",
  },
  {
    id: "lash-duo",
    name: "Everyday Lash & Applicator Duo",
    brand: "Luxe Lash Co.",
    price: 24,
    category: "Lashes",
    image: p6.url,
    rating: 4.9,
    reviews: 105,
  },
  {
    id: "gua-sha",
    name: "Rose Quartz Glow Duo",
    brand: "Slow Sunday",
    price: 32,
    category: "Spa",
    image: p7.url,
    rating: 4.8,
    reviews: 64,
    badge: "Bestseller",
  },
  {
    id: "natural-lashes",
    name: "Natural Flutter Lash Set",
    brand: "Luxe Lash Co.",
    price: 16,
    category: "Lashes",
    image: p0.url,
    rating: 4.7,
    reviews: 56,
  },
  {
    id: "lash-tools",
    name: "Precision Lash Tool Set",
    brand: "Flutter Beauty",
    price: 19,
    category: "Lashes",
    image: p6.url,
    rating: 4.8,
    reviews: 42,
  },
  {
    id: "wispy-lashes",
    name: "Wispy Weekend Lashes",
    brand: "Flutter Beauty",
    price: 21,
    category: "Lashes",
    image: p0.url,
    rating: 4.9,
    reviews: 67,
  },
  {
    id: "satin-cap",
    name: "Satin Sleep Cap",
    brand: "Crown & Silk",
    price: 15,
    category: "Hair",
    image: p2.url,
    rating: 4.7,
    reviews: 90,
  },
  {
    id: "curl-cream",
    name: "Lavender Curl Defining Cream",
    brand: "Root Ritual",
    price: 23,
    category: "Hair",
    image: p5.url,
    rating: 4.8,
    reviews: 61,
  },
  {
    id: "repair-mask",
    name: "Weekly Repair Hair Treatment",
    brand: "Root Ritual",
    price: 30,
    category: "Hair",
    image: p5.url,
    rating: 4.9,
    reviews: 76,
  },
  {
    id: "short-nails",
    name: "Short & Sweet Press-Ons",
    brand: "Polished by Nia",
    price: 12,
    category: "Nails",
    image: p1.url,
    rating: 4.8,
    reviews: 44,
  },
  {
    id: "pink-nails",
    name: "Ballet Pink Nail Set",
    brand: "Nail Muse",
    price: 17,
    category: "Nails",
    image: p1.url,
    rating: 4.7,
    reviews: 52,
  },
  {
    id: "oval-nails",
    name: "Everyday Oval Press-Ons",
    brand: "Nail Muse",
    price: 16,
    category: "Nails",
    image: p1.url,
    rating: 4.9,
    reviews: 38,
  },
  {
    id: "nail-bundle",
    name: "Blush Press-On Trio",
    brand: "Polished by Nia",
    price: 35,
    category: "Nails",
    image: p1.url,
    rating: 4.8,
    reviews: 28,
    badge: "New",
  },
  {
    id: "pastel-polish",
    name: "Pastel Days Polish Collection",
    brand: "The Color Edit",
    price: 28,
    category: "Polish",
    image: p4.url,
    rating: 4.8,
    reviews: 82,
  },
  {
    id: "spring-polish",
    name: "Spring Refresh Gel Set",
    brand: "Gloss Theory",
    price: 34,
    category: "Polish",
    image: p4.url,
    rating: 4.7,
    reviews: 49,
  },
  {
    id: "mini-polish",
    name: "Mini Mani Color Kit",
    brand: "Gloss Theory",
    price: 25,
    category: "Polish",
    image: p4.url,
    rating: 4.9,
    reviews: 71,
  },
  {
    id: "spa-soak",
    name: "Botanical Reset Bath Salts",
    brand: "Slow Sunday",
    price: 20,
    category: "Spa",
    image: p3.url,
    rating: 4.8,
    reviews: 43,
  },
  {
    id: "roller",
    name: "Rose Quartz Facial Roller",
    brand: "Petal Rituals",
    price: 24,
    category: "Spa",
    image: p7.url,
    rating: 4.9,
    reviews: 94,
  },
  {
    id: "spa-kit",
    name: "Sunday Spa Ritual Kit",
    brand: "Petal Rituals",
    price: 48,
    category: "Spa",
    image: p3.url,
    rating: 4.8,
    reviews: 57,
  },
];
export const cities = ["Los Angeles, CA", "Houston, TX", "Atlanta, GA", "New York, NY"] as const;
export type Service = { name: string; price: number; category?: Category };
export type Pro = {
  id: string;
  name: string;
  type: "Salon" | "Freelancer";
  city: string;
  zip: string;
  image?: string;
  rating?: number;
  reviews?: number;
  isDemo?: boolean;
  contact?: { email: string; phone: string; website: string; instagram: string };
  services: Service[];
  bio: string;
};
export const pros: Pro[] = [
  {
    id: "velvet",
    name: "Velvet Nail Studio",
    type: "Salon",
    city: cities[0],
    zip: "90012",
    image: pro0.url,
    rating: 4.9,
    reviews: 126,
    bio: "Your little corner of calm, color, and beautifully cared-for nails in downtown LA.",
    services: [
      { name: "Gel manicure", price: 45, category: "Nails" },
      { name: "Nail art", price: 65, category: "Polish" },
      { name: "Spa pedicure", price: 55, category: "Spa" },
    ],
  },
  {
    id: "brianna",
    name: "Brianna Lashes, mobile",
    type: "Freelancer",
    city: cities[0],
    zip: "90028",
    image: pro1.url,
    rating: 4.9,
    reviews: 89,
    bio: "Soft, natural lashes tailored to you, with the convenience of a mobile appointment.",
    services: [
      { name: "Classic lash set", price: 90, category: "Lashes" },
      { name: "Lash fill", price: 45, category: "Lashes" },
      { name: "Lash lift", price: 65, category: "Lashes" },
    ],
  },
  {
    id: "bloom",
    name: "Bloom Hair Collective",
    type: "Salon",
    city: cities[0],
    zip: "90036",
    image: pro2.url,
    rating: 4.8,
    reviews: 152,
    bio: "Healthy hair, fresh cuts, and a welcoming team for every texture.",
    services: [
      { name: "Silk press", price: 85, category: "Hair" },
      { name: "Hair treatment", price: 45, category: "Hair" },
      { name: "Cut & style", price: 75, category: "Hair" },
    ],
  },
  {
    id: "nia",
    name: "Nails by Nia",
    type: "Freelancer",
    city: cities[0],
    zip: "90026",
    image: pro3.url,
    rating: 4.9,
    reviews: 67,
    bio: "Thoughtful nail art and beautifully polished everyday sets.",
    services: [
      { name: "Classic manicure", price: 35, category: "Nails" },
      { name: "Gel polish", price: 45, category: "Polish" },
      { name: "Custom nail art", price: 70, category: "Nails" },
    ],
  },
  {
    id: "petal",
    name: "Petal & Stone Spa",
    type: "Salon",
    city: cities[0],
    zip: "90048",
    image: pro4.url,
    rating: 4.8,
    reviews: 104,
    bio: "A restorative escape for your skin, body, and busy mind.",
    services: [
      { name: "Signature facial", price: 95, category: "Spa" },
      { name: "Relaxation massage", price: 120, category: "Spa" },
      { name: "Express facial", price: 55, category: "Spa" },
    ],
  },
  {
    id: "amara",
    name: "Amara Beauty",
    type: "Freelancer",
    city: cities[0],
    zip: "90016",
    image: pro5.url,
    rating: 4.9,
    reviews: 83,
    bio: "Protective styling and personal beauty care that celebrates you.",
    services: [
      { name: "Protective styling", price: 180, category: "Hair" },
      { name: "Natural hair care", price: 65, category: "Hair" },
      { name: "Lash application", price: 35, category: "Lashes" },
    ],
  },
  {
    id: "houston-nails",
    name: "Honey Nail Lounge",
    type: "Salon",
    city: cities[1],
    zip: "77002",
    image: pro0.url,
    rating: 4.8,
    reviews: 77,
    bio: "A fresh manicure and a warm welcome in the heart of Houston.",
    services: [
      { name: "Gel manicure", price: 40, category: "Nails" },
      { name: "Polish change", price: 35, category: "Polish" },
      { name: "Spa pedicure", price: 60, category: "Spa" },
    ],
  },
  {
    id: "houston-lashes",
    name: "Jade Lash Artistry",
    type: "Freelancer",
    city: cities[1],
    zip: "77006",
    image: pro1.url,
    rating: 4.9,
    reviews: 55,
    bio: "Custom lash looks with a light touch and lasting finish.",
    services: [
      { name: "Classic lash set", price: 95, category: "Lashes" },
      { name: "Hybrid lashes", price: 130, category: "Lashes" },
      { name: "Lash fill", price: 55, category: "Lashes" },
    ],
  },
  {
    id: "atlanta-hair",
    name: "The Curl Room",
    type: "Salon",
    city: cities[2],
    zip: "30308",
    image: pro2.url,
    rating: 4.9,
    reviews: 112,
    bio: "Expert curl care, expressive cuts, and healthy hair rituals.",
    services: [
      { name: "Curly cut", price: 85, category: "Hair" },
      { name: "Deep conditioning", price: 45, category: "Hair" },
      { name: "Silk press", price: 95, category: "Hair" },
    ],
  },
  {
    id: "atlanta-nails",
    name: "Manis by Maya",
    type: "Freelancer",
    city: cities[2],
    zip: "30312",
    image: pro3.url,
    rating: 4.8,
    reviews: 62,
    bio: "Hand-painted details and impeccable nail care in Atlanta.",
    services: [
      { name: "Gel manicure", price: 45, category: "Nails" },
      { name: "Polish refresh", price: 35, category: "Polish" },
      { name: "Nail art set", price: 80, category: "Nails" },
    ],
  },
  {
    id: "ny-spa",
    name: "Sunday Skin Studio",
    type: "Salon",
    city: cities[3],
    zip: "10012",
    image: pro4.url,
    rating: 4.9,
    reviews: 143,
    bio: "Personalized facials and peaceful beauty rituals in SoHo.",
    services: [
      { name: "Glow facial", price: 110, category: "Spa" },
      { name: "Express reset", price: 65, category: "Spa" },
      { name: "Lash lift", price: 85, category: "Lashes" },
    ],
  },
  {
    id: "ny-hair",
    name: "Simone Styles",
    type: "Freelancer",
    city: cities[3],
    zip: "10027",
    image: pro5.url,
    rating: 4.8,
    reviews: 91,
    bio: "Beautiful braids, healthy hair, and styling with personality.",
    services: [
      { name: "Braids", price: 180, category: "Hair" },
      { name: "Wash & style", price: 65, category: "Hair" },
      { name: "Hair treatment", price: 45, category: "Hair" },
    ],
  },
];
export const usd = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
export const startingPrice = (pro: Pro) =>
  Math.min(...pro.services.map((service) => service.price));
export function filterProducts(category: CategoryFilter, query: string, maxPrice: number) {
  const term = query.toLowerCase().trim();
  return products.filter(
    (p) =>
      (category === "All" || p.category === category) &&
      p.price <= maxPrice &&
      `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(term),
  );
}
export function filterPros(
  category: CategoryFilter,
  query: string,
  location: string,
  maxPrice: number,
  source: Pro[] = pros,
) {
  const term = query.toLowerCase().trim();
  const place = location.toLowerCase().trim();
  return source.filter(
    (p) =>
      (category === "All" || p.services.some((s) => s.category === category)) &&
      startingPrice(p) <= maxPrice &&
      `${p.name} ${p.city} ${p.services.map((s) => s.name).join(" ")}`
        .toLowerCase()
        .includes(term) &&
      (!place || `${p.city} ${p.zip}`.toLowerCase().includes(place)),
  );
}
