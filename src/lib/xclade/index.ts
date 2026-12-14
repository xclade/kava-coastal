import { cache } from "react";
import {
  DEMO_COLLECTIONS,
  DEMO_HOMEPAGE,
  DEMO_PRODUCTS,
  DEMO_STORES,
} from "@/lib/demo/catalog";
import { isXcladeConfigured, xcladeGraphQL } from "./client";
import {
  mapXcladeCategoryToCollection,
  mapXcladeCollection,
  mapXcladeProduct,
} from "./mappers";
import {
  HOME_BOOTSTRAP_QUERY,
  LIST_PRODUCTS_QUERY,
  PRODUCT_BY_HANDLE_QUERY,
  PRODUCT_REVIEWS_QUERY,
  REGIONS_QUERY,
} from "./queries";
import type {
  Collection,
  HomepageData,
  Product,
  ProductFilterParams,
  SearchResult,
  StoreLocation,
  XcladeCategory,
  XcladeCollection,
  XcladeProduct,
  XcladeRegion,
  XcladeReview,
} from "./types";

export { isXcladeConfigured };
export * from "./types";

/**
 * Resolves the store's default pricing region (`region_id` + `currency_code`)
 * via Xclade Storefront GraphQL `regions` query.
 */
export const getDefaultRegion = cache(async (): Promise<XcladeRegion | null> => {
  if (!isXcladeConfigured()) return null;
  const res = await xcladeGraphQL<{ regions?: { regions?: XcladeRegion[] } }>(
    REGIONS_QUERY,
    { limit: 20 },
    { revalidate: 300, tags: ["xclade-regions"] }
  );
  const regions = res.data?.regions?.regions ?? [];
  return (
    regions.find((r) => r.currency_code?.toLowerCase() === "usd") ??
    regions[0] ??
    null
  );
});

async function getPricingContext() {
  const region = await getDefaultRegion();
  if (!region) return { currency_code: "usd" };
  return {
    region_id: region.id,
    currency_code: (region.currency_code || "usd").toLowerCase(),
  };
}

/**
 * Fetches live store catalog & taxonomies in a single GraphQL roundtrip when
 * `XCLADE_STORE_URL` is configured; otherwise returns the bundled KOVA demo catalog.
 */
const getBootstrap = cache(async () => {
  if (!isXcladeConfigured()) {
    return {
      mode: "demo" as const,
      products: DEMO_PRODUCTS,
      collections: DEMO_COLLECTIONS,
      categories: [] as XcladeCategory[],
    };
  }

  const pricing_context = await getPricingContext();
  const res = await xcladeGraphQL<{
    products?: { products?: XcladeProduct[] };
    productCategories?: { product_categories?: XcladeCategory[] };
    collections?: { collections?: XcladeCollection[] };
  }>(
    HOME_BOOTSTRAP_QUERY,
    { productLimit: 48, taxonomyLimit: 24, pricing_context },
    { revalidate: 60, tags: ["xclade-catalog"] }
  );

  const rawProducts = res.data?.products?.products ?? [];
  const rawCategories = res.data?.productCategories?.product_categories ?? [];
  const rawCollections = res.data?.collections?.collections ?? [];

  if (!res.ok || rawProducts.length === 0) {
    // Graceful fallback so a freshly provisioned empty store still renders cleanly
    return {
      mode: "demo" as const,
      products: DEMO_PRODUCTS,
      collections: DEMO_COLLECTIONS,
      categories: rawCategories,
    };
  }

  const products = rawProducts.map((p, idx) => mapXcladeProduct(p, idx));
  const collections: Collection[] = [
    {
      slug: "all",
      title: "Shop All",
      eyebrow: "COMPLETE ARCHIVE",
      description: "Browse every published product currently live in our catalog.",
      heroImage: products[0]?.gallery[0] || "/images/editorial/hero-main.jpg",
      itemCount: products.length,
    },
    ...rawCollections.map((c) => mapXcladeCollection(c)),
    ...rawCategories
      .filter((cat) => !rawCollections.some((c) => c.handle === cat.handle))
      .map((cat) => mapXcladeCategoryToCollection(cat)),
  ];

  return {
    mode: "live" as const,
    products,
    collections,
    categories: rawCategories,
  };
});

export async function getStorefrontMode(): Promise<"live" | "demo"> {
  const boot = await getBootstrap();
  return boot.mode;
}

export async function getProducts(
  filters: ProductFilterParams = {}
): Promise<Product[]> {
  const boot = await getBootstrap();
  let list = [...boot.products];

  // If live mode + specific search query, also leverage server GraphQL filtering when needed
  if (boot.mode === "live" && filters.query && filters.query.trim()) {
    const pricing_context = await getPricingContext();
    const res = await xcladeGraphQL<{ products?: { products?: XcladeProduct[] } }>(
      LIST_PRODUCTS_QUERY,
      {
        limit: 48,
        filter: { q: filters.query.trim() },
        pricing_context,
      },
      { revalidate: 30 }
    );
    if (res.ok && Array.isArray(res.data?.products?.products)) {
      list = res.data.products.products.map((p, i) => mapXcladeProduct(p, i));
    }
  } else if (filters.query && filters.query.trim()) {
    const q = filters.query.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.colors.some((c) => c.name.toLowerCase().includes(q))
    );
  }

  if (filters.collection && filters.collection !== "all") {
    const slug = filters.collection;
    if (slug === "sale") {
      list = list.filter((p) => Boolean(p.compareAtPrice && p.compareAtPrice > p.price));
    } else {
      const matched = list.filter(
        (p) => p.collectionSlugs.includes(slug) || p.categorySlug === slug
      );
      list = matched;
    }
  }

  if (filters.category && filters.category !== "all") {
    const cat = filters.category.toLowerCase();
    list = list.filter(
      (p) =>
        p.categorySlug === cat ||
        p.collectionSlugs.includes(cat) ||
        p.category.toLowerCase() === cat
    );
  }

  if (filters.colors && filters.colors.length > 0) {
    const wanted = new Set(filters.colors.map((c) => c.toLowerCase()));
    list = list.filter((p) =>
      p.colors.some((c) => wanted.has(c.name.toLowerCase()))
    );
  }

  if (filters.sizes && filters.sizes.length > 0) {
    const wanted = new Set(filters.sizes.map((s) => s.toUpperCase()));
    list = list.filter((p) =>
      p.sizes.some((s) => wanted.has(s.toUpperCase()))
    );
  }

  if (typeof filters.minPrice === "number") {
    list = list.filter((p) => p.price >= filters.minPrice!);
  }
  if (typeof filters.maxPrice === "number") {
    list = list.filter((p) => p.price <= filters.maxPrice!);
  }
  if (filters.onSaleOnly) {
    list = list.filter((p) => Boolean(p.compareAtPrice && p.compareAtPrice > p.price));
  }

  switch (filters.sort) {
    case "price-asc":
      list.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      list.sort((a, b) => b.price - a.price);
      break;
    case "newest":
      list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      break;
    case "best-selling":
      list.sort((a, b) => a.salesRank - b.salesRank);
      break;
    case "featured":
    default:
      list.sort((a, b) => a.featuredRank - b.featuredRank);
      break;
  }

  return list;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (isXcladeConfigured()) {
    const pricing_context = await getPricingContext();
    const res = await xcladeGraphQL<{ productByHandle?: XcladeProduct | null }>(
      PRODUCT_BY_HANDLE_QUERY,
      { handle: slug, pricing_context },
      { revalidate: 60, tags: [`product-${slug}`] }
    );
    const liveProduct = res.data?.productByHandle;
    if (res.ok && liveProduct) {
      const revRes = await xcladeGraphQL<{
        reviews?: { reviews?: XcladeReview[] };
      }>(
        PRODUCT_REVIEWS_QUERY,
        { productId: liveProduct.id, limit: 20 },
        { revalidate: 60 }
      );
      return mapXcladeProduct(
        liveProduct,
        0,
        revRes.data?.reviews?.reviews ?? []
      );
    }
  }

  return DEMO_PRODUCTS.find((p) => p.slug === slug) ?? null;
}

export async function getRelatedProducts(
  product: Product,
  limit = 5
): Promise<Product[]> {
  const all = await getProducts();
  const sameCategory = all.filter(
    (p) => p.id !== product.id && p.categorySlug === product.categorySlug
  );
  const others = all.filter(
    (p) => p.id !== product.id && p.categorySlug !== product.categorySlug
  );
  return [...sameCategory, ...others].slice(0, limit);
}

export async function getCollections(): Promise<Collection[]> {
  const boot = await getBootstrap();
  return boot.collections;
}

export async function getCollectionBySlug(
  slug: string
): Promise<Collection | null> {
  const collections = await getCollections();
  const found = collections.find((c) => c.slug === slug);
  if (found) return found;
  if (slug === "new-arrivals" || slug === "best-sellers" || slug === "sale") {
    return DEMO_COLLECTIONS.find((c) => c.slug === slug) ?? null;
  }
  return null;
}

export async function searchCatalog(
  query: string,
  category?: string
): Promise<SearchResult> {
  const [products, collections] = await Promise.all([
    getProducts({
      query,
      category: category && category !== "all" ? category : undefined,
    }),
    getCollections(),
  ]);
  const q = query.trim().toLowerCase();
  return {
    products: products.slice(0, 8),
    collections: collections
      .filter((c) => c.slug !== "all" && (!q || c.title.toLowerCase().includes(q)))
      .slice(0, 5),
    suggestions: [
      "Corduroy Jacket",
      "Fisherman Sweater",
      "Recycled Puffer",
      "Brushed Flannel",
      "Merino Beanie",
    ].filter((s) => !q || s.toLowerCase().includes(q)),
  };
}

export async function getHomepageData(): Promise<HomepageData> {
  const boot = await getBootstrap();
  if (boot.mode === "demo") return DEMO_HOMEPAGE;

  // Hydrate category strip with live Xclade categories when connected
  const liveCategoryStrip =
    boot.categories.length > 0
      ? boot.categories.slice(0, 7).map((cat, idx) => ({
          slug: cat.handle,
          title: cat.name,
          image:
            cat.product_category_images?.[0]?.url ||
            DEMO_HOMEPAGE.categoryStrip[idx % DEMO_HOMEPAGE.categoryStrip.length].image,
          href: `/collections/${cat.handle}`,
        }))
      : DEMO_HOMEPAGE.categoryStrip;

  return {
    ...DEMO_HOMEPAGE,
    categoryStrip: liveCategoryStrip,
  };
}

export async function getStores(): Promise<StoreLocation[]> {
  return DEMO_STORES;
}

export const xclade = {
  isConfigured: isXcladeConfigured,
  getStorefrontMode,
  getDefaultRegion,
  getProducts,
  getProductBySlug,
  getRelatedProducts,
  getCollections,
  getCollectionBySlug,
  searchCatalog,
  getHomepageData,
  getStores,
};
