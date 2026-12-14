import type {
  Collection,
  Product,
  ProductColor,
  ProductReview,
  ProductVariant,
  XcladeCategory,
  XcladeCollection,
  XcladeProduct,
  XcladeReview,
} from "./types";

const SWATCH_HEX_MAP: Record<string, string> = {
  obsidian: "#1E1F21",
  black: "#18181B",
  charcoal: "#3B3E42",
  stone: "#CFC8BC",
  warm: "#D9CFC1",
  ivory: "#F2EFE9",
  white: "#F4F2EC",
  oat: "#DDD4C4",
  walnut: "#7A5B43",
  brown: "#6E4F3A",
  tan: "#A88B63",
  navy: "#253144",
  indigo: "#3E4F69",
  slate: "#7A8C9F",
  olive: "#59644C",
  pine: "#1E3C35",
  rust: "#A8593A",
  terracotta: "#B94A2C",
};

function inferHexFromLabel(label: string, idx: number): string {
  const low = (label || "").toLowerCase();
  for (const [key, hex] of Object.entries(SWATCH_HEX_MAP)) {
    if (low.includes(key)) return hex;
  }
  const fallback = ["#7A5B43", "#253144", "#59644C", "#DDD4C4", "#A8593A"];
  return fallback[idx % fallback.length];
}

/**
 * Normalizes a raw Xclade GraphQL `Product` into the storefront UI `Product` model.
 * Preserves real Xclade variant IDs (`variant_...`) so cart mutations work natively.
 */
export function mapXcladeProduct(
  raw: XcladeProduct,
  index = 0,
  reviews: XcladeReview[] = []
): Product {
  const rawVariants = Array.isArray(raw.variants) ? raw.variants : [];
  const firstVar = rawVariants[0];

  const primaryImage =
    firstVar?.variant_image?.url ||
    firstVar?.thumbnail ||
    raw.thumbnail ||
    raw.images?.[0]?.url ||
    "/images/products/jacket-corduroy-bark.jpg";

  const gallerySet = new Set<string>([primaryImage]);
  if (raw.thumbnail) gallerySet.add(raw.thumbnail);
  for (const img of raw.images ?? []) {
    if (img?.url) gallerySet.add(img.url);
  }
  for (const v of rawVariants) {
    if (v.variant_image?.url) gallerySet.add(v.variant_image.url);
  }
  const gallery = Array.from(gallerySet);

  // Prices in Xclade GraphQL are already major currency units (e.g. 228 = $228.00)
  const price =
    Number(firstVar?.calculated_price?.calculated_amount) ||
    Number(firstVar?.prices?.[0]?.amount) ||
    0;
  const orig = Number(firstVar?.calculated_price?.original_amount) || 0;
  const compareAtPrice = orig > price && price > 0 ? orig : undefined;
  const currencyCode = (
    firstVar?.calculated_price?.currency_code ||
    firstVar?.prices?.[0]?.currency_code ||
    "USD"
  ).toUpperCase();

  const colorMap = new Map<string, ProductColor>();
  const sizeSet = new Set<string>();
  const variants: ProductVariant[] = [];

  rawVariants.forEach((v, vIdx) => {
    let colorName = "";
    let sizeName = "";

    for (const opt of v.options ?? []) {
      const optTitle = (opt.option?.title || "").toLowerCase();
      if (optTitle.includes("color") || optTitle.includes("tone") || optTitle.includes("finish")) {
        colorName = opt.value;
      } else if (optTitle.includes("size")) {
        sizeName = opt.value;
      }
    }

    if (!colorName && !sizeName) {
      const parts = String(v.title || "Standard")
        .split("/")
        .map((s) => s.trim())
        .filter(Boolean);
      if (parts.length >= 2) {
        colorName = parts[0];
        sizeName = parts[1];
      } else {
        colorName = "Default";
        sizeName = parts[0] || "OS";
      }
    } else {
      if (!colorName) colorName = "Default";
      if (!sizeName) sizeName = "OS";
    }

    if (!colorMap.has(colorName)) {
      colorMap.set(colorName, {
        name: colorName,
        hex: inferHexFromLabel(colorName, colorMap.size),
        image: v.variant_image?.url || v.thumbnail || primaryImage,
        hoverImage: gallery[1],
      });
    }
    sizeSet.add(sizeName);

    const vPrice =
      Number(v.calculated_price?.calculated_amount) ||
      Number(v.prices?.[0]?.amount) ||
      price;
    const vOrig = Number(v.calculated_price?.original_amount) || 0;
    const manages = Boolean(v.manage_inventory);
    const inv =
      !manages || Boolean(v.allow_backorder)
        ? Math.max(12, Number(v.inventory_quantity ?? 12))
        : Math.max(0, Number(v.inventory_quantity ?? 0));

    variants.push({
      id: v.id,
      sku: v.sku || `${raw.handle.toUpperCase()}-${vIdx + 1}`,
      title: v.title || `${colorName} / ${sizeName}`,
      color: colorName,
      size: sizeName,
      price: vPrice,
      compareAtPrice: vOrig > vPrice ? vOrig : undefined,
      inventory: inv,
    });
  });

  if (colorMap.size === 0) {
    colorMap.set("Default", {
      name: "Default",
      hex: "#121413",
      image: primaryImage,
      hoverImage: gallery[1],
    });
  }
  if (sizeSet.size === 0) {
    sizeSet.add("OS");
  }

  const primaryCat = raw.categories?.[0];
  const collectionSlugs = new Set<string>(["all", "new-arrivals", "best-sellers"]);
  if (raw.collection?.handle) collectionSlugs.add(raw.collection.handle);
  for (const cat of raw.categories ?? []) {
    if (cat.handle) collectionSlugs.add(cat.handle);
  }
  if (compareAtPrice) collectionSlugs.add("sale");

  const specs: { label: string; value: string }[] = [];
  if (raw.material) specs.push({ label: "Material", value: raw.material });
  if (raw.weight) specs.push({ label: "Weight", value: `${raw.weight}g` });
  if (raw.brand?.name) specs.push({ label: "Maker", value: raw.brand.name });
  if (specs.length === 0) {
    specs.push({ label: "Availability", value: "Ships within 1–2 business days" });
  }

  const mappedReviews: ProductReview[] = reviews.map((r) => ({
    id: r.id,
    author: [r.first_name, r.last_name].filter(Boolean).join(" ") || "Verified Buyer",
    location: r.location || "Verified Order",
    rating: Math.max(1, Math.min(5, Math.round(r.rating || 5))),
    title: r.title || "Customer Review",
    body: r.content,
    fit: "True to Size",
    date: r.created_at ? new Date(r.created_at).toLocaleDateString() : "Recently",
    verified: Boolean(r.verified_purchase ?? true),
  }));

  return {
    id: raw.id,
    slug: raw.handle,
    title: raw.title,
    subtitle: raw.subtitle || raw.material || "Small-batch studio release",
    category: primaryCat?.name || raw.collection?.title || "Catalog",
    categorySlug: primaryCat?.handle || raw.collection?.handle || "all",
    collectionSlugs: Array.from(collectionSlugs),
    vendor: raw.brand?.name || "Xclade Store",
    price,
    compareAtPrice,
    currencyCode,
    badge: compareAtPrice ? "sale" : index < 4 ? "new" : "bestseller",
    rating: Number(raw.rating_summary?.average_rating) || 4.9,
    reviewCount: Number(raw.rating_summary?.review_count) || mappedReviews.length,
    shortDescription:
      raw.subtitle ||
      (raw.description ? raw.description.slice(0, 170) : "Crafted with enduring natural materials."),
    description:
      raw.description ||
      raw.subtitle ||
      "Engineered for everyday utility and lasting comfort.",
    highlights: [
      raw.material ? raw.material.slice(0, 34) : "Small-Batch Craft",
      "30-Day Free Returns",
      "Express Shipping Available",
    ],
    colors: Array.from(colorMap.values()),
    sizes: Array.from(sizeSet),
    gallery,
    variants,
    specs,
    materialsAndCare: [
      raw.material || "Crafted from selected natural fibers.",
      "Care instructions included on interior garment label.",
    ],
    reviews: mappedReviews,
    featuredRank: index + 1,
    salesRank: index + 1,
    createdAt: new Date().toISOString().slice(0, 10),
  };
}

export function mapXcladeCollection(
  raw: XcladeCollection,
  fallbackImage = "/images/editorial/hero-main.jpg"
): Collection {
  const meta = (raw.metadata || {}) as Record<string, unknown>;
  const heroImage =
    typeof meta.image_url === "string" && meta.image_url
      ? meta.image_url
      : fallbackImage;
  return {
    slug: raw.handle,
    title: raw.title,
    eyebrow: "COLLECTION",
    description:
      typeof meta.description === "string" && meta.description
        ? meta.description
        : `Explore curated pieces from ${raw.title}.`,
    heroImage,
  };
}

export function mapXcladeCategoryToCollection(
  raw: XcladeCategory,
  fallbackImage = "/images/products/jacket-corduroy-bark.jpg"
): Collection {
  const img =
    raw.product_category_images?.[0]?.url ||
    (typeof raw.metadata?.image_url === "string" ? raw.metadata.image_url : "") ||
    fallbackImage;
  return {
    slug: raw.handle,
    title: raw.name,
    eyebrow: "CATEGORY",
    description:
      raw.description || `Explore our curated ${raw.name.toLowerCase()} selection.`,
    heroImage: img,
  };
}
