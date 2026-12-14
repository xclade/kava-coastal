/**
 * Domain types for both:
 * 1. Raw Xclade Storefront GraphQL payloads (`Xclade*` types matching `graph/store/schema/*.graphqls`)
 * 2. Clean UI-ready storefront models (`Product`, `Collection`, `CartItem`, etc.)
 */

// ---------------------------------------------------------------------------
// RAW XCLADE GRAPHQL SCHEMA TYPES
// ---------------------------------------------------------------------------

export interface XcladeRegion {
  id: string;
  name: string;
  currency_code: string;
  automatic_taxes?: boolean;
  countries?: Array<{ iso_2: string; display_name: string }>;
}

export interface XcladeCalculatedPrice {
  calculated_amount?: number | null;
  original_amount?: number | null;
  currency_code?: string | null;
  price_list_type?: string | null;
}

export interface XcladeVariantOptionValue {
  id: string;
  value: string;
  option_id?: string;
  option?: { id: string; title: string } | null;
}

export interface XcladeVariant {
  id: string;
  title: string;
  sku?: string | null;
  thumbnail?: string | null;
  inventory_quantity?: number | null;
  allow_backorder?: boolean | null;
  manage_inventory?: boolean | null;
  options?: XcladeVariantOptionValue[] | null;
  variant_image?: { id: string; url: string; alt?: string | null } | null;
  calculated_price?: XcladeCalculatedPrice | null;
  prices?: Array<{
    id: string;
    amount: number;
    currency_code: string;
  }> | null;
}

export interface XcladeProduct {
  id: string;
  title: string;
  handle: string;
  subtitle?: string | null;
  description?: string | null;
  status?: string | null;
  thumbnail?: string | null;
  material?: string | null;
  weight?: number | null;
  metadata?: Record<string, unknown> | null;
  collection_id?: string | null;
  collection?: { id: string; title: string; handle: string } | null;
  brand?: { id: string; name: string } | null;
  categories?: Array<{ id: string; name: string; handle: string }> | null;
  tags?: Array<{ id: string; value: string }> | null;
  images?: Array<{ id: string; url: string; rank?: number | null }> | null;
  options?: Array<{
    id: string;
    title: string;
    values?: Array<{ id: string; value: string }> | null;
  }> | null;
  rating_summary?: {
    average_rating?: number | null;
    review_count?: number | null;
  } | null;
  variants?: XcladeVariant[] | null;
}

export interface XcladeCategory {
  id: string;
  name: string;
  handle: string;
  description?: string | null;
  rank?: number | null;
  metadata?: Record<string, unknown> | null;
  product_category_images?: Array<{ id: string; url: string; type?: string | null }> | null;
}

export interface XcladeCollection {
  id: string;
  title: string;
  handle: string;
  metadata?: Record<string, unknown> | null;
}

export interface XcladeCartLineItem {
  id: string;
  title: string;
  subtitle?: string | null;
  thumbnail?: string | null;
  quantity: number;
  variant_id: string;
  product_id?: string | null;
  product_title?: string | null;
  product_handle?: string | null;
  variant_sku?: string | null;
  variant_title?: string | null;
  unit_price: number;
  compare_at_unit_price?: number | null;
  subtotal: number;
  total: number;
}

export interface XcladeCart {
  id: string;
  region_id?: string | null;
  customer_id?: string | null;
  payment_collection_id?: string | null;
  currency_code: string;
  email?: string | null;
  subtotal: number;
  discount_total: number;
  shipping_total: number;
  tax_total: number;
  total: number;
  metadata?: Record<string, unknown> | null;
  promotions?: Array<{ id: string; code: string; is_automatic?: boolean }> | null;
  shipping_methods?: Array<{
    id: string;
    name: string;
    amount: number;
    shipping_option_id?: string;
  }> | null;
  items: XcladeCartLineItem[];
}

export interface XcladeShippingOption {
  id: string;
  name: string;
  amount: number;
  price_type?: string | null;
  calculated_price?: { calculated_amount?: number | null } | null;
}

export interface XcladePaymentProvider {
  id: string;
  is_enabled?: boolean;
  provider_type?: string | null;
  display_name?: string | null;
  description?: string | null;
  instructions?: string | null;
}

export interface XcladeCustomer {
  id: string;
  email: string;
  first_name?: string | null;
  last_name?: string | null;
  phone?: string | null;
}

export interface XcladeReview {
  id: string;
  title?: string | null;
  content: string;
  rating: number;
  first_name?: string | null;
  last_name?: string | null;
  location?: string | null;
  verified_purchase?: boolean | null;
  created_at?: string | null;
}

// ---------------------------------------------------------------------------
// NORMALIZED STOREFRONT UI MODELS
// ---------------------------------------------------------------------------

export type BadgeType = "new" | "sale" | "bestseller" | "limited";

export interface ProductColor {
  name: string;
  hex: string;
  image: string;
  hoverImage?: string;
}

export interface ProductVariant {
  id: string;
  sku: string;
  title: string;
  color: string;
  size: string;
  price: number;
  compareAtPrice?: number;
  inventory: number;
}

export interface ProductReview {
  id: string;
  author: string;
  location: string;
  rating: number;
  title: string;
  body: string;
  fit: "Runs Small" | "True to Size" | "Runs Large";
  date: string;
  verified: boolean;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  categorySlug: string;
  collectionSlugs: string[];
  vendor: string;
  price: number;
  compareAtPrice?: number;
  currencyCode: string;
  badge?: BadgeType;
  rating: number;
  reviewCount: number;
  shortDescription: string;
  description: string;
  highlights: string[];
  colors: ProductColor[];
  sizes: string[];
  gallery: string[];
  variants: ProductVariant[];
  specs: { label: string; value: string }[];
  materialsAndCare: string[];
  reviews: ProductReview[];
  featuredRank: number;
  salesRank: number;
  createdAt: string;
}

export interface Collection {
  slug: string;
  title: string;
  eyebrow: string;
  description: string;
  heroImage: string;
  itemCount?: number;
  featuredSubcollections?: {
    slug: string;
    title: string;
    image: string;
  }[];
}

export interface CategoryTile {
  slug: string;
  title: string;
  image: string;
  href: string;
}

export interface HeroBentoCard {
  id: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  ctaLabel: string;
  href: string;
  image: string;
  tone: "dark-photo" | "slate" | "sand" | "sage";
}

export interface EditorialCampaignCard {
  id: string;
  eyebrow: string;
  title: string;
  href: string;
  image: string;
  itemCount: number;
  insetImage: string;
}

export interface SeasonalEditTab {
  id: string;
  label: string;
  description: string;
  cards: {
    title: string;
    image: string;
    productSlug: string;
  }[];
}

export interface LookbookHotspot {
  id: string;
  productSlug: string;
  xPercent: number;
  yPercent: number;
  defaultColor: string;
  defaultSize: string;
}

export interface LookbookBundle {
  eyebrow: string;
  title: string;
  subtitle: string;
  bundleDiscountPercent: number;
  image: string;
  hotspots: LookbookHotspot[];
}

export interface CustomerStory {
  id: string;
  author: string;
  location: string;
  quote: string;
  image: string;
  productSlug: string;
  rating: number;
}

export interface CommunityPost {
  id: string;
  handle: string;
  caption: string;
  image: string;
  productSlug: string;
}

export interface StoreLocation {
  id: string;
  city: string;
  state: string;
  neighborhood: string;
  address: string;
  hours: string;
  phone: string;
  services: string[];
  image: string;
}

export type ProductSortKey =
  | "featured"
  | "best-selling"
  | "newest"
  | "price-asc"
  | "price-desc";

export interface ProductFilterParams {
  collection?: string;
  category?: string;
  query?: string;
  colors?: string[];
  sizes?: string[];
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  onSaleOnly?: boolean;
  sort?: ProductSortKey;
}

export interface SearchResult {
  products: Product[];
  collections: Collection[];
  suggestions: string[];
}

export interface HomepageData {
  heroBento: HeroBentoCard[];
  categoryStrip: CategoryTile[];
  campaigns: EditorialCampaignCard[];
  seasonalEdit: {
    eyebrow: string;
    title: string;
    subtitle: string;
    tabs: SeasonalEditTab[];
  };
  lookbook: LookbookBundle;
  customerStories: CustomerStory[];
  communityPosts: CommunityPost[];
  popularSearches: {
    label: string;
    href: string;
    image: string;
  }[];
}
