"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  ChevronDown,
  Heart,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  Ruler,
  ShieldCheck,
  Star,
  Truck,
  X,
} from "lucide-react";
import { useStore } from "@/context/store-context";
import type { Product } from "@/lib/xclade/types";
import { calculateDiscountPercent, cn, formatMoney } from "@/lib/utils";

export function ProductDetailView({ product }: { product: Product }) {
  const router = useRouter();
  const { addToCart, busyCart, currency, isWishlisted, toggleWishlist } =
    useStore();

  const [selectedColor, setSelectedColor] = useState(
    product.colors[0]?.name ?? ""
  );
  const [selectedSize, setSelectedSize] = useState(
    product.sizes[1] ?? product.sizes[0] ?? "OS"
  );
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(
    product.colors[0]?.image ?? product.gallery[0]
  );
  const [openAccordion, setOpenAccordion] = useState<string>("specs");
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const galleryImages = useMemo(() => {
    const set = new Set<string>();
    for (const c of product.colors) {
      if (c.image) set.add(c.image);
    }
    for (const img of product.gallery) set.add(img);
    return Array.from(set);
  }, [product]);

  const activeVariant = useMemo(
    () =>
      product.variants.find(
        (v) => v.color === selectedColor && v.size === selectedSize
      ) ?? product.variants[0],
    [product.variants, selectedColor, selectedSize]
  );

  const unitPrice = activeVariant?.price ?? product.price;
  const compareAt = activeVariant?.compareAtPrice ?? product.compareAtPrice;
  const discountPct = calculateDiscountPercent(unitPrice, compareAt);
  const wishlisted = isWishlisted(product.id);
  const inStock = (activeVariant?.inventory ?? 12) > 0;

  const handleSelectColor = (colorName: string, colorImage: string) => {
    setSelectedColor(colorName);
    setActiveImage(colorImage);
  };

  const handleAddToBag = async () => {
    await addToCart({
      product,
      variantId: activeVariant?.id,
      color: selectedColor,
      size: selectedSize,
      quantity,
      openDrawer: true,
    });
  };

  const handleBuyNow = async () => {
    await addToCart({
      product,
      variantId: activeVariant?.id,
      color: selectedColor,
      size: selectedSize,
      quantity,
      openDrawer: false,
    });
    router.push("/checkout");
  };

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
      <div className="flex flex-col-reverse gap-4 sm:flex-row lg:col-span-7">
        <div className="no-scrollbar flex gap-2.5 overflow-x-auto sm:w-20 sm:shrink-0 sm:flex-col sm:overflow-visible">
          {galleryImages.map((img, i) => (
            <button
              key={`${img}-${i}`}
              type="button"
              onClick={() => setActiveImage(img)}
              aria-label={`View image ${i + 1}`}
              className={cn(
                "relative aspect-[3/4] w-16 shrink-0 overflow-hidden rounded-xl border bg-surface transition-colors sm:w-full",
                activeImage === img
                  ? "border-pine ring-2 ring-pine/20"
                  : "border-transparent hover:border-hairline"
              )}
            >
              <Image
                src={img}
                alt={`${product.title} view ${i + 1}`}
                fill
                sizes="80px"
                className="object-cover"
              />
            </button>
          ))}
        </div>

        <div className="relative aspect-[3/4] flex-1 overflow-hidden rounded-2xl bg-surface">
          <Image
            src={activeImage}
            alt={`${product.title} in ${selectedColor}`}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 52vw"
            className="object-cover"
          />
          {discountPct ? (
            <span className="absolute top-4 left-4 rounded-full bg-sale px-3 py-1 text-xs font-bold text-white">
              Save {discountPct}%
            </span>
          ) : null}
        </div>
      </div>

      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-32">
          <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
            <div className="flex items-center gap-2">
              <Link
                href={`/collections/${product.categorySlug}`}
                className="font-semibold tracking-wider text-pine uppercase hover:underline"
              >
                {product.category}
              </Link>
              <span>·</span>
              <span>{product.vendor}</span>
            </div>

            <div className="flex items-center gap-1 text-ink">
              <Star className="h-3.5 w-3.5 fill-pine text-pine" />
              <span className="font-semibold tabular-nums">
                {product.rating.toFixed(1)}
              </span>
              <span className="text-ink-muted">({product.reviewCount})</span>
            </div>
          </div>

          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {product.title}
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">{product.subtitle}</p>

          <div className="mt-4 flex items-baseline gap-3 tabular-nums">
            <span
              className={cn(
                "font-display text-2xl font-bold",
                compareAt ? "text-sale" : "text-ink"
              )}
            >
              {formatMoney(unitPrice, currency)}
            </span>
            {compareAt ? (
              <span className="text-base text-ink-muted line-through">
                {formatMoney(compareAt, currency)}
              </span>
            ) : null}
          </div>

          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-y border-hairline py-3.5 text-xs font-medium text-ink">
            {product.highlights.map((h) => (
              <span key={h} className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-pine" />
                {h}
              </span>
            ))}
          </div>

          <div
            className={cn(
              "mt-4 flex items-center gap-2 text-xs font-semibold",
              inStock ? "text-success" : "text-sale"
            )}
          >
            <span
              className={cn(
                "h-2 w-2 rounded-full",
                inStock ? "bg-success" : "bg-sale"
              )}
            />
            <span>
              {inStock
                ? `In stock (${activeVariant?.inventory ?? 12} ready to ship)`
                : "Currently out of stock"}
            </span>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
            {product.shortDescription}
          </p>

          <div className="mt-6">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-ink">
                Color:{" "}
                <span className="font-normal text-ink-secondary">
                  {selectedColor}
                </span>
              </span>
            </div>
            <div className="mt-2.5 flex items-center gap-2.5">
              {product.colors.map((color) => {
                const active = color.name === selectedColor;
                return (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => handleSelectColor(color.name, color.image)}
                    aria-label={`Select ${color.name}`}
                    title={color.name}
                    className={cn(
                      "h-9 w-9 rounded-lg border transition-all duration-150",
                      active
                        ? "border-ink ring-2 ring-ink ring-offset-2"
                        : "border-black/15 hover:border-ink/60"
                    )}
                    style={{ backgroundColor: color.hex }}
                  />
                );
              })}
            </div>
          </div>

          <div className="mt-6">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-ink">
                Size:{" "}
                <span className="font-normal text-ink-secondary">
                  {selectedSize}
                </span>
              </span>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex items-center gap-1 font-semibold text-pine underline underline-offset-4 hover:text-ink"
              >
                <Ruler className="h-3.5 w-3.5" />
                <span>Size Guide</span>
              </button>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-2">
              {product.sizes.map((size) => {
                const active = size === selectedSize;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={cn(
                      "flex h-11 min-w-12 items-center justify-center rounded-full border px-4 text-xs font-semibold transition-colors duration-150",
                      active
                        ? "border-ink bg-ink text-white"
                        : "border-hairline bg-white text-ink hover:border-ink"
                    )}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-7 flex items-center gap-3">
            <div className="inline-flex h-12 items-center rounded-full border border-hairline bg-surface px-1">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="flex h-10 w-9 items-center justify-center text-ink-secondary hover:text-ink"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-8 text-center text-sm font-semibold tabular-nums text-ink">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                aria-label="Increase quantity"
                className="flex h-10 w-9 items-center justify-center text-ink-secondary hover:text-ink"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={!inStock || busyCart}
              onClick={() => void handleAddToBag()}
              className="h-12 flex-1 rounded-full bg-surface px-6 text-sm font-semibold text-ink transition-colors duration-150 hover:bg-pine hover:text-white disabled:opacity-45"
            >
              Add to Bag · {formatMoney(unitPrice * quantity, currency)}
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id, product.title)}
              aria-label={wishlisted ? "Remove from saved" : "Save item"}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-hairline text-ink transition-colors hover:border-ink"
            >
              <Heart
                className={cn("h-5 w-5", wishlisted && "fill-sale text-sale")}
              />
            </button>
          </div>

          <button
            type="button"
            disabled={!inStock || busyCart}
            onClick={() => void handleBuyNow()}
            className="mt-3 h-12 w-full rounded-full bg-ink text-sm font-semibold text-white transition-colors duration-150 hover:bg-pine disabled:opacity-45"
          >
            Buy It Now
          </button>

          <div className="mt-6 space-y-3 rounded-2xl border border-hairline bg-surface/50 p-4 text-xs text-ink-secondary">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-success" />
              <div>
                <p className="font-semibold text-ink">
                  Pickup available at Carmel Flagship Studio
                </p>
                <p className="mt-0.5">Usually ready in 2 hours · Free</p>
              </div>
            </div>
            <div className="flex items-center gap-3 border-t border-hairline pt-3">
              <Truck className="h-4 w-4 shrink-0 text-pine" />
              <span>Free express shipping on orders over $120</span>
            </div>
            <div className="flex items-center gap-3">
              <RotateCcw className="h-4 w-4 shrink-0 text-pine" />
              <span>Free 30-day returns &amp; instant size exchanges</span>
            </div>
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-4 w-4 shrink-0 text-pine" />
              <span>Covered by KOVA Lifetime Stitch Repair</span>
            </div>
          </div>

          <div className="mt-7 divide-y divide-hairline border-y border-hairline">
            <AccordionItem
              id="specs"
              title="Specifications & Fit"
              openId={openAccordion}
              onToggle={setOpenAccordion}
            >
              <dl className="space-y-2.5 text-sm">
                {product.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex items-start justify-between gap-4"
                  >
                    <dt className="text-ink-muted">{spec.label}</dt>
                    <dd className="text-right font-medium text-ink">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </AccordionItem>

            <AccordionItem
              id="details"
              title="Design Notes"
              openId={openAccordion}
              onToggle={setOpenAccordion}
            >
              <p className="text-sm leading-relaxed text-ink-secondary">
                {product.description}
              </p>
            </AccordionItem>

            <AccordionItem
              id="care"
              title="Materials & Care"
              openId={openAccordion}
              onToggle={setOpenAccordion}
            >
              <ul className="list-disc space-y-1.5 pl-4 text-sm text-ink-secondary">
                {product.materialsAndCare.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </AccordionItem>
          </div>
        </div>
      </div>

      {sizeGuideOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Size Guide"
        >
          <div
            className="animate-fade-in fixed inset-0 bg-black/45 backdrop-blur-[2px]"
            onClick={() => setSizeGuideOpen(false)}
          />
          <div className="animate-pop-in relative w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-ink">
                Size &amp; Fit Guide
              </h2>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Close size guide"
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-surface"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1.5 text-xs text-ink-secondary">
              Measurements in inches. Cut for a relaxed coastal drape — choose
              your standard size for layering or size down for a tailored fit.
            </p>
            <table className="mt-5 w-full text-left text-xs tabular-nums">
              <thead>
                <tr className="border-b border-hairline text-ink-muted">
                  <th className="py-2 font-semibold">Size</th>
                  <th className="py-2 font-semibold">Chest</th>
                  <th className="py-2 font-semibold">Waist</th>
                  <th className="py-2 font-semibold">Sleeve</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-ink">
                {[
                  ["XS", "34–36\"", "27–29\"", "32.5\""],
                  ["S", "36–38\"", "29–31\"", "33.5\""],
                  ["M", "38–40\"", "31–33\"", "34.5\""],
                  ["L", "41–43\"", "33–35\"", "35.5\""],
                  ["XL", "44–46\"", "36–38\"", "36.5\""],
                ].map((row) => (
                  <tr key={row[0]}>
                    <td className="py-2.5 font-semibold">{row[0]}</td>
                    <td className="py-2.5">{row[1]}</td>
                    <td className="py-2.5">{row[2]}</td>
                    <td className="py-2.5">{row[3]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function AccordionItem({
  id,
  title,
  openId,
  onToggle,
  children,
}: {
  id: string;
  title: string;
  openId: string;
  onToggle: (id: string) => void;
  children: React.ReactNode;
}) {
  const isOpen = openId === id;
  return (
    <div>
      <button
        type="button"
        onClick={() => onToggle(isOpen ? "" : id)}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between py-4 text-left text-sm font-semibold text-ink"
      >
        <span>{title}</span>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-ink-muted transition-transform duration-150",
            isOpen && "rotate-180"
          )}
        />
      </button>
      {isOpen ? <div className="pb-5">{children}</div> : null}
    </div>
  );
}
