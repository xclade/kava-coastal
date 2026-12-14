"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/product/product-card";
import type { Product } from "@/lib/xclade/types";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "new-arrivals", label: "New Arrivals" },
  { id: "best-sellers", label: "Best Sellers" },
  { id: "coastal-essentials", label: "Coastal Essentials" },
] as const;

export function TabbedProductGrid({ products }: { products: Product[] }) {
  const [activeTab, setActiveTab] =
    useState<(typeof TABS)[number]["id"]>("new-arrivals");

  const visibleProducts = useMemo(() => {
    const filtered = products.filter((p) =>
      p.collectionSlugs.includes(activeTab)
    );
    const pool = filtered.length >= 5 ? filtered : products;
    return pool.length >= 10 ? pool.slice(0, 10) : pool.slice(0, 5);
  }, [products, activeTab]);

  return (
    <section className="container-store py-12">
      <div className="flex flex-col items-start justify-between gap-4 border-b border-hairline pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold tracking-[0.12em] text-ink-muted uppercase">
            CURATED SELECTION
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            The Seasonal Lineup
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <div
            role="tablist"
            aria-label="Product collections"
            className="flex items-center gap-5"
          >
            {TABS.map((tab) => {
              const isActive = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "relative pb-1.5 text-sm font-semibold transition-colors duration-150",
                    isActive
                      ? "text-ink after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-pine"
                      : "text-ink-muted hover:text-ink"
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <Link
            href={`/collections/${activeTab}`}
            className="hidden items-center gap-1 text-xs font-semibold text-pine hover:underline md:inline-flex"
          >
            <span>View all</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-5">
        {visibleProducts.map((product, index) => (
          <ProductCard key={product.id} product={product} priority={index < 5} />
        ))}
      </div>

      <div className="mt-10 flex justify-center">
        <Link
          href={`/collections/${activeTab}`}
          className="inline-flex items-center gap-2 rounded-full border border-ink px-7 py-3 text-sm font-semibold text-ink transition-colors duration-150 hover:bg-ink hover:text-white"
        >
          <span>Shop All {TABS.find((t) => t.id === activeTab)?.label}</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
