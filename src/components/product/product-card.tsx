"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, Plus } from "lucide-react";
import { useStore } from "@/context/store-context";
import type { Product } from "@/lib/xclade/types";
import { calculateDiscountPercent, cn, formatMoney } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  variant?: "grid" | "list";
  priority?: boolean;
}

export function ProductCard({
  product,
  variant = "grid",
  priority = false,
}: ProductCardProps) {
  const { addToCart, busyCart, currency, isWishlisted, toggleWishlist } = useStore();
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [showQuickSizes, setShowQuickSizes] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const activeColor = product.colors[selectedColorIdx] ?? product.colors[0];
  const primaryImage = activeColor?.image ?? product.gallery[0];
  const secondaryImage = activeColor?.hoverImage;
  const discountPct = calculateDiscountPercent(
    product.price,
    product.compareAtPrice
  );
  const wishlisted = isWishlisted(product.id);

  const handleQuickAdd = (size: string) => {
    void addToCart({
      product,
      color: activeColor?.name,
      size,
      quantity: 1,
      openDrawer: true,
    });
    setShowQuickSizes(false);
  };

  if (variant === "list") {
    return (
      <article className="group flex flex-col gap-5 rounded-2xl border border-hairline bg-white p-4 transition-colors duration-200 hover:border-ink/25 sm:flex-row">
        <Link
          href={`/products/${product.slug}`}
          className="relative aspect-[3/4] w-full shrink-0 overflow-hidden rounded-xl bg-surface sm:w-44"
        >
          <Image
            src={primaryImage}
            alt={product.title}
            fill
            sizes="(max-width: 640px) 100vw, 176px"
            className="object-cover"
          />
          {product.badge ? (
            <BadgePill badge={product.badge} discountPct={discountPct} />
          ) : null}
        </Link>

        <div className="flex flex-1 flex-col justify-between gap-4 py-1">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.08em] text-ink-muted uppercase">
                  {product.category}
                </p>
                <Link
                  href={`/products/${product.slug}`}
                  className="mt-1 block font-display text-lg font-semibold text-ink transition-colors hover:text-pine"
                >
                  {product.title}
                </Link>
              </div>
              <div className="text-right tabular-nums">
                <span
                  className={cn(
                    "text-base font-semibold",
                    product.compareAtPrice ? "text-sale" : "text-ink"
                  )}
                >
                  {formatMoney(product.price, currency)}
                </span>
                {product.compareAtPrice ? (
                  <span className="ml-2 text-sm text-ink-muted line-through">
                    {formatMoney(product.compareAtPrice, currency)}
                  </span>
                ) : null}
              </div>
            </div>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-secondary">
              {product.shortDescription}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              {product.colors.map((color, idx) => (
                <button
                  key={color.name}
                  type="button"
                  onClick={() => setSelectedColorIdx(idx)}
                  aria-label={`Select color ${color.name}`}
                  title={color.name}
                  className={cn(
                    "h-5 w-5 rounded-md border transition-all duration-150",
                    idx === selectedColorIdx
                      ? "border-ink ring-2 ring-ink ring-offset-2"
                      : "border-black/15 hover:border-ink/60"
                  )}
                  style={{ backgroundColor: color.hex }}
                />
              ))}
              <span className="ml-1 text-xs text-ink-muted">
                {activeColor?.name}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleWishlist(product.id, product.title)}
                aria-label={wishlisted ? "Remove from saved" : "Save item"}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-hairline text-ink-secondary transition-colors hover:border-ink hover:text-ink"
              >
                <Heart
                  className={cn("h-4 w-4", wishlisted && "fill-sale text-sale")}
                />
              </button>
              <button
                type="button"
                disabled={busyCart}
                onClick={() => handleQuickAdd(product.sizes[1] ?? product.sizes[0])}
                className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-pine disabled:opacity-50"
              >
                Quick Add
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className="group flex flex-col"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setShowQuickSizes(false);
      }}
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-surface">
        <Link
          href={`/products/${product.slug}`}
          className="block h-full w-full"
          aria-label={product.title}
        >
          <Image
            src={primaryImage}
            alt={`${product.title} in ${activeColor?.name ?? "default"}`}
            fill
            priority={priority}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className="object-cover"
          />
          {secondaryImage && isHovered ? (
            <Image
              src={secondaryImage}
              alt=""
              aria-hidden="true"
              fill
              loading="eager"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
              className="animate-fade-in object-cover"
            />
          ) : null}
        </Link>

        {product.badge ? (
          <BadgePill badge={product.badge} discountPct={discountPct} />
        ) : null}

        <button
          type="button"
          onClick={() => toggleWishlist(product.id, product.title)}
          aria-label={wishlisted ? "Remove from saved items" : "Save item"}
          className={cn(
            "absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-ink shadow-xs backdrop-blur-xs transition-opacity duration-150",
            wishlisted
              ? "opacity-100"
              : "opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
          )}
        >
          <Heart
            className={cn(
              "h-4 w-4 transition-colors",
              wishlisted ? "fill-sale text-sale" : "text-ink"
            )}
          />
        </button>

        <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 flex flex-col items-end">
          {showQuickSizes ? (
            <div className="animate-pop-in pointer-events-auto w-full rounded-lg border border-black/5 bg-white/95 p-2 shadow-md backdrop-blur-xs">
              <div className="mb-1.5 flex items-center justify-between px-1">
                <span className="text-[11px] font-semibold text-ink-secondary">
                  Quick Add · Select Size
                </span>
                <button
                  type="button"
                  onClick={() => setShowQuickSizes(false)}
                  className="text-[11px] text-ink-muted hover:text-ink"
                >
                  Close
                </button>
              </div>
              <div className="flex flex-wrap gap-1">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    disabled={busyCart}
                    onClick={() => handleQuickAdd(size)}
                    className="flex-1 min-w-[36px] rounded-md border border-hairline bg-white py-1.5 text-xs font-semibold text-ink transition-colors duration-150 hover:border-pine hover:bg-pine hover:text-white disabled:opacity-50"
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() =>
                product.sizes.length === 1
                  ? handleQuickAdd(product.sizes[0])
                  : setShowQuickSizes(true)
              }
              aria-label={`Quick add ${product.title}`}
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-ink shadow-xs backdrop-blur-xs transition-all duration-150 hover:bg-ink hover:text-white sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{product.sizes.length === 1 ? "Add" : "Quick Add"}</span>
            </button>
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-1 flex-col">
        <p className="text-[11px] font-semibold tracking-[0.08em] text-ink-muted uppercase">
          {product.category}
        </p>

        <Link
          href={`/products/${product.slug}`}
          className="mt-1 line-clamp-1 text-[15px] font-semibold text-ink transition-colors duration-150 hover:text-pine"
        >
          {product.title}
        </Link>

        <div className="mt-1 flex items-baseline gap-2 tabular-nums">
          <span
            className={cn(
              "text-sm font-semibold",
              product.compareAtPrice ? "text-sale" : "text-ink"
            )}
          >
            {formatMoney(product.price, currency)}
          </span>
          {product.compareAtPrice ? (
            <span className="text-xs text-ink-muted line-through">
              {formatMoney(product.compareAtPrice, currency)}
            </span>
          ) : null}
        </div>

        {product.colors.length > 0 ? (
          <div className="mt-2.5 flex items-center gap-1.5">
            {product.colors.map((color, idx) => (
              <button
                key={color.name}
                type="button"
                onClick={() => setSelectedColorIdx(idx)}
                aria-label={`${product.title} in ${color.name}`}
                title={color.name}
                className={cn(
                  "h-4 w-4 rounded-[5px] border transition-all duration-150",
                  idx === selectedColorIdx
                    ? "border-ink ring-1 ring-ink ring-offset-2"
                    : "border-black/15 hover:border-ink/60"
                )}
                style={{ backgroundColor: color.hex }}
              />
            ))}
          </div>
        ) : null}
      </div>
    </article>
  );
}

function BadgePill({
  badge,
  discountPct,
}: {
  badge: NonNullable<Product["badge"]>;
  discountPct: number | null;
}) {
  if (badge === "sale") {
    return (
      <span className="pointer-events-none absolute top-2.5 left-2.5 rounded-full bg-sale px-2.5 py-0.5 text-[11px] font-semibold text-white">
        {discountPct ? `-${discountPct}%` : "Sale"}
      </span>
    );
  }
  if (badge === "new") {
    return (
      <span className="pointer-events-none absolute top-2.5 left-2.5 rounded-full bg-badge-new px-2.5 py-0.5 text-[11px] font-semibold text-white">
        New
      </span>
    );
  }
  if (badge === "bestseller") {
    return (
      <span className="pointer-events-none absolute top-2.5 left-2.5 rounded-full bg-ink px-2.5 py-0.5 text-[11px] font-semibold text-white">
        Best Seller
      </span>
    );
  }
  return (
    <span className="pointer-events-none absolute top-2.5 left-2.5 rounded-full bg-pine px-2.5 py-0.5 text-[11px] font-semibold text-sand-gold">
      Limited
    </span>
  );
}
