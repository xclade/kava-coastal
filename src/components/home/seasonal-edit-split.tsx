"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useStore } from "@/context/store-context";
import type { HomepageData, Product } from "@/lib/xclade/types";
import { cn, formatMoney } from "@/lib/utils";

interface SeasonalEditSplitProps {
  data: HomepageData["seasonalEdit"];
  products: Product[];
}

export function SeasonalEditSplit({ data, products }: SeasonalEditSplitProps) {
  const { currency } = useStore();
  const [activeTabId, setActiveTabId] = useState(data.tabs[0]?.id ?? "");

  const productBySlug = useMemo(
    () => new Map(products.map((p) => [p.slug, p])),
    [products]
  );

  const activeTab =
    data.tabs.find((t) => t.id === activeTabId) ?? data.tabs[0];
  if (!activeTab) return null;

  return (
    <section className="container-store py-14">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="text-[11px] font-bold tracking-[0.14em] text-pine uppercase">
            {data.eyebrow}
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {data.title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
            {data.subtitle}
          </p>

          <div className="mt-7 flex flex-col border-l border-hairline">
            {data.tabs.map((tab) => {
              const isActive = tab.id === activeTab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTabId(tab.id)}
                  className={cn(
                    "-ml-px border-l-2 py-3 pl-5 text-left transition-colors duration-150",
                    isActive
                      ? "border-pine text-ink"
                      : "border-transparent text-ink-muted hover:border-hairline hover:text-ink"
                  )}
                >
                  <span className="block font-display text-base font-bold">
                    {tab.label}
                  </span>
                  {isActive ? (
                    <span className="mt-1 block text-xs leading-relaxed text-ink-secondary">
                      {tab.description}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          <Link
            href="/collections/all"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-pine"
          >
            <span>Shop All Products</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-8">
          {activeTab.cards.map((card, idx) => {
            const product =
              productBySlug.get(card.productSlug) ?? products[idx % Math.max(1, products.length)];
            return (
              <div
                key={card.title}
                className="group relative flex min-h-[460px] flex-col justify-end overflow-hidden rounded-2xl bg-pine p-5 sm:min-h-[520px]"
              >
                <Image
                  src={card.image}
                  alt={card.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent"
                  aria-hidden="true"
                />

                <div className="relative z-10">
                  <h3 className="mb-3 font-display text-2xl font-bold text-white">
                    {card.title}
                  </h3>

                  {product ? (
                    <Link
                      href={`/products/${product.slug}`}
                      className="flex items-center gap-3.5 rounded-xl bg-black/55 p-2.5 text-white backdrop-blur-md transition-colors duration-150 hover:bg-black/75"
                    >
                      <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-surface">
                        <Image
                          src={product.gallery[0]}
                          alt={product.title}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-white">
                          {product.title}
                        </p>
                        <p className="mt-0.5 text-xs font-medium tabular-nums text-white/80">
                          {formatMoney(product.price, currency)}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-ink">
                        Shop
                      </span>
                    </Link>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
