/**
 * Single-file storefront configuration.
 * Edit brand copy, links, promo codes, shipping thresholds, and store locations here.
 * Visual colors live in `src/app/globals.css` (`@theme inline`).
 */

export const siteConfig = {
  brand: {
    name: "KOVA",
    mark: "KOVA®",
    tagline: "Coastal utility & everyday garments, crafted in small runs.",
    description:
      "Open-source Next.js App Router storefront template powered natively by the Xclade Storefront GraphQL API, with calm CSS micro-interactions and zero-setup demo mode.",
    email: "hello@kovastudio.co",
    phone: "+1 (805) 555-0194",
    hours: "Mon–Sat, 9am–6pm PST",
    address: "418 Coast Highway, Carmel-by-the-Sea, CA 93923",
    instagramHandle: "@kova.studio",
  },

  shipping: {
    freeThreshold: 120,
    standardRate: 9.5,
    expressRate: 18,
    announcement:
      "Complimentary express shipping on orders over $120 · Free 30-day returns",
  },

  promo: {
    eyebrow: "SEASONAL ARCHIVE",
    title: "20% off coastal layers & heavyweight knits",
    subtitle:
      "Apply code at checkout on full-price outerwear, sweaters, and corduroy.",
    code: "COAST20",
    // Used in local Demo Mode; in live Xclade GraphQL mode, promo codes are validated
    // directly by `addCartPromotions` on your Xclade store backend.
    demoCodes: {
      COAST20: { label: "Seasonal 20% Off", percentOff: 20 },
      WELCOME15: { label: "Welcome 15% Off", percentOff: 15 },
      LOOK10: { label: "Complete Look Bundle", percentOff: 10 },
    } as Record<string, { label: string; percentOff: number }>,
  },

  currencies: [
    { code: "USD" as const, label: "United States (USD $)", symbol: "$" },
    { code: "CAD" as const, label: "Canada (CAD $)", symbol: "CA$" },
    { code: "EUR" as const, label: "Europe (EUR €)", symbol: "€" },
    { code: "GBP" as const, label: "United Kingdom (GBP £)", symbol: "£" },
  ],

  utilityLinks: [
    { label: "Help & Sizing", href: "/about#faq" },
    { label: "Find a Store", href: "/stores" },
    { label: "Our Craft", href: "/about" },
  ],

  mainNav: [
    { label: "New Arrivals", href: "/collections/new-arrivals" },
    { label: "Outerwear", href: "/collections/jackets" },
    { label: "Sweaters & Knits", href: "/collections/sweaters" },
    { label: "Flannels & Tops", href: "/collections/flannels" },
    { label: "Bottoms", href: "/collections/pants" },
    { label: "Accessories", href: "/collections/accessories" },
    { label: "Archive Sale", href: "/collections/sale", highlight: true },
  ],

  searchCategories: [
    { value: "all", label: "All Categories" },
    { value: "jackets", label: "Jackets & Puffers" },
    { value: "sweaters", label: "Sweaters & Hoodies" },
    { value: "flannels", label: "Flannels & Tees" },
    { value: "pants", label: "Pants & Shorts" },
    { value: "accessories", label: "Hats & Socks" },
  ],

  footer: {
    storePromo: {
      headline: "Visit one of our 6 coastal flagship stores.",
      subcopy: "Complimentary hemming, wax reproofing, and espresso daily.",
      ctaLabel: "Find a Store",
      ctaHref: "/stores",
      image: "/images/editorial/coastal-store.jpg",
    },
    columns: [
      {
        title: "Shop",
        links: [
          { label: "Shop All", href: "/collections/all" },
          { label: "New Arrivals", href: "/collections/new-arrivals" },
          { label: "Best Sellers", href: "/collections/best-sellers" },
          { label: "Jackets & Outerwear", href: "/collections/jackets" },
          { label: "Sweaters & Fleece", href: "/collections/sweaters" },
          { label: "Archive Sale", href: "/collections/sale" },
        ],
      },
      {
        title: "Company",
        links: [
          { label: "Our Story & Materials", href: "/about" },
          { label: "Flagship Stores", href: "/stores" },
          { label: "Lifetime Repair Program", href: "/about#craft" },
          { label: "Account", href: "/account" },
          { label: "Saved Items", href: "/wishlist" },
        ],
      },
      {
        title: "Support",
        links: [
          { label: "Shipping & Delivery", href: "/about#faq" },
          { label: "30-Day Free Returns", href: "/about#faq" },
          { label: "Size & Fit Guide", href: "/about#faq" },
          { label: "Search Catalog", href: "/search" },
          { label: "Contact Studio", href: "/stores" },
        ],
      },
    ],
  },
} as const;

export type CurrencyCode = (typeof siteConfig.currencies)[number]["code"];
