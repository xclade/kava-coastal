"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, Heart, ShoppingBag } from "lucide-react";
import { ProductCard } from "@/components/product/product-card";
import { useStore } from "@/context/store-context";
import type { Product } from "@/lib/xclade/types";

export function WishlistView({ products }: { products: Product[] }) {
  const { wishlistIds, addManyToCart, busyCart } = useStore();

  const savedProducts = useMemo(() => {
    const idSet = new Set(wishlistIds);
    return products.filter((p) => idSet.has(p.id));
  }, [products, wishlistIds]);

  const recommended = useMemo(
    () => products.filter((p) => !wishlistIds.includes(p.id)).slice(0, 5),
    [products, wishlistIds]
  );

  const handleAddAllToBag = async () => {
    if (savedProducts.length === 0) return;
    await addManyToCart(
      savedProducts.map((product) => ({
        product,
        color: product.colors[0]?.name,
        size: product.sizes.includes("M") ? "M" : product.sizes[0],
        quantity: 1,
      }))
    );
  };

  return (
    <div className="container-store py-8 pb-16">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-xs font-medium text-ink-muted"
      >
        <Link href="/" className="hover:text-ink">
          Home
        </Link>
        <span>/</span>
        <span className="text-ink">Saved Items</span>
      </nav>

      <header className="mt-6 flex flex-col justify-between gap-4 border-b border-hairline pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold tracking-[0.14em] text-pine uppercase">
            PERSONAL ARCHIVE
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Saved Items ({savedProducts.length})
          </h1>
          <p className="mt-1.5 text-sm text-ink-secondary">
            Garments you have bookmarked for later. Saved locally in your browser.
          </p>
        </div>

        {savedProducts.length > 0 ? (
          <button
            type="button"
            disabled={busyCart}
            onClick={() => void handleAddAllToBag()}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-pine px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-pine-hover disabled:opacity-60"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Add All to Bag</span>
          </button>
        ) : null}
      </header>

      {savedProducts.length === 0 ? (
        <div className="my-10 rounded-3xl bg-surface px-6 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-pine shadow-xs">
            <Heart className="h-5 w-5" />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-ink">
            Your saved list is empty
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-secondary">
            Tap the heart icon on any garment to keep track of sizes, colors, and
            seasonal layers you want to revisit.
          </p>
          <Link
            href="/collections/all"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-pine"
          >
            <span>Explore the Collection</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 xl:gap-x-5">
          {savedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {recommended.length > 0 ? (
        <section className="mt-16 border-t border-hairline pt-12">
          <div className="mb-7 flex items-end justify-between">
            <div>
              <p className="text-[11px] font-bold tracking-[0.12em] text-ink-muted uppercase">
                POPULAR THIS SEASON
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-ink">
                Recommended for You
              </h2>
            </div>
            <Link
              href="/collections/best-sellers"
              className="text-sm font-semibold text-pine hover:underline"
            >
              View best sellers →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-5">
            {recommended.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
