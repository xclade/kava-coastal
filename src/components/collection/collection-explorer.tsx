"use client";

import React, { useMemo, useState } from "react";
import { LayoutGrid, List, SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/product/product-card";
import { useStore } from "@/context/store-context";
import type { Product, ProductSortKey } from "@/lib/xclade/types";
import { cn, formatMoney } from "@/lib/utils";

export function CollectionExplorer({
  initialProducts,
  collectionTitle,
}: {
  initialProducts: Product[];
  collectionTitle: string;
}) {
  const { currency } = useStore();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sort, setSort] = useState<ProductSortKey>("featured");

  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [onSaleOnly, setOnSaleOnly] = useState(false);

  const maxCatalogPrice = useMemo(
    () => Math.max(300, ...initialProducts.map((p) => p.price)),
    [initialProducts]
  );
  const [maxPrice, setMaxPrice] = useState<number>(maxCatalogPrice);

  const facets = useMemo(() => {
    const categories = new Map<string, number>();
    const colors = new Map<string, { hex: string; count: number }>();
    const sizes = new Set<string>();

    for (const p of initialProducts) {
      categories.set(p.category, (categories.get(p.category) ?? 0) + 1);
      for (const c of p.colors) {
        const existing = colors.get(c.name);
        colors.set(c.name, { hex: c.hex, count: (existing?.count ?? 0) + 1 });
      }
      for (const s of p.sizes) sizes.add(s);
    }

    return {
      categories: Array.from(categories.entries()),
      colors: Array.from(colors.entries()),
      sizes: Array.from(sizes),
    };
  }, [initialProducts]);

  const filteredProducts = useMemo(() => {
    let list = [...initialProducts];
    if (selectedCategories.length > 0) {
      const set = new Set(selectedCategories);
      list = list.filter((p) => set.has(p.category));
    }
    if (selectedColors.length > 0) {
      const set = new Set(selectedColors);
      list = list.filter((p) => p.colors.some((c) => set.has(c.name)));
    }
    if (selectedSizes.length > 0) {
      const set = new Set(selectedSizes);
      list = list.filter((p) => p.sizes.some((s) => set.has(s)));
    }
    if (onSaleOnly) {
      list = list.filter((p) => Boolean(p.compareAtPrice && p.compareAtPrice > p.price));
    }
    if (maxPrice < maxCatalogPrice) {
      list = list.filter((p) => p.price <= maxPrice);
    }

    switch (sort) {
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
      default:
        list.sort((a, b) => a.featuredRank - b.featuredRank);
        break;
    }

    return list;
  }, [
    initialProducts,
    selectedCategories,
    selectedColors,
    selectedSizes,
    onSaleOnly,
    maxPrice,
    maxCatalogPrice,
    sort,
  ]);

  const activeFilterCount =
    selectedCategories.length +
    selectedColors.length +
    selectedSizes.length +
    (onSaleOnly ? 1 : 0) +
    (maxPrice < maxCatalogPrice ? 1 : 0);

  const toggleItem = (
    list: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    value: string
  ) => {
    setter(list.includes(value) ? list.filter((i) => i !== value) : [...list, value]);
  };

  const resetAll = () => {
    setSelectedCategories([]);
    setSelectedColors([]);
    setSelectedSizes([]);
    setOnSaleOnly(false);
    setMaxPrice(maxCatalogPrice);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 border-y border-hairline py-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-2 rounded-full border border-hairline bg-white px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-ink"
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>Filter</span>
            {activeFilterCount > 0 ? (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-pine px-1.5 text-[11px] font-bold text-white tabular-nums">
                {activeFilterCount}
              </span>
            ) : null}
          </button>

          <p className="text-sm text-ink-secondary tabular-nums">
            <strong className="font-semibold text-ink">
              {filteredProducts.length}
            </strong>{" "}
            {filteredProducts.length === 1 ? "garment" : "garments"}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <label
              htmlFor="collection-sort"
              className="hidden text-xs font-semibold text-ink-muted sm:inline"
            >
              Sort by
            </label>
            <select
              id="collection-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as ProductSortKey)}
              className="rounded-full border border-hairline bg-white px-4 py-2 text-xs font-semibold text-ink outline-none hover:border-ink/40 focus:border-pine"
            >
              <option value="featured">Featured</option>
              <option value="best-selling">Best Selling</option>
              <option value="newest">Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>

          <div
            className="hidden items-center rounded-full border border-hairline p-0.5 sm:inline-flex"
            role="group"
            aria-label="Layout view"
          >
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full transition-colors",
                viewMode === "grid"
                  ? "bg-ink text-white"
                  : "text-ink-muted hover:text-ink"
              )}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="List view"
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full transition-colors",
                viewMode === "list"
                  ? "bg-ink text-white"
                  : "text-ink-muted hover:text-ink"
              )}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {activeFilterCount > 0 ? (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {selectedCategories.map((cat) => (
            <FilterChip
              key={`cat-${cat}`}
              label={cat}
              onRemove={() => toggleItem(selectedCategories, setSelectedCategories, cat)}
            />
          ))}
          {selectedColors.map((col) => (
            <FilterChip
              key={`col-${col}`}
              label={col}
              onRemove={() => toggleItem(selectedColors, setSelectedColors, col)}
            />
          ))}
          {selectedSizes.map((sz) => (
            <FilterChip
              key={`sz-${sz}`}
              label={`Size ${sz}`}
              onRemove={() => toggleItem(selectedSizes, setSelectedSizes, sz)}
            />
          ))}
          {onSaleOnly ? (
            <FilterChip label="Archive Sale" onRemove={() => setOnSaleOnly(false)} />
          ) : null}
          {maxPrice < maxCatalogPrice ? (
            <FilterChip
              label={`Under ${formatMoney(maxPrice, currency)}`}
              onRemove={() => setMaxPrice(maxCatalogPrice)}
            />
          ) : null}

          <button
            type="button"
            onClick={resetAll}
            className="ml-1 text-xs font-semibold text-pine underline underline-offset-4 hover:text-ink"
          >
            Clear all
          </button>
        </div>
      ) : null}

      {filteredProducts.length === 0 ? (
        <div className="my-16 rounded-3xl bg-surface px-6 py-16 text-center">
          <h3 className="font-display text-xl font-bold text-ink">
            No garments match your filters
          </h3>
          <p className="mt-1.5 text-sm text-ink-secondary">
            Try clearing a color, size, or price filter to see everything in{" "}
            {collectionTitle}.
          </p>
          <button
            type="button"
            onClick={resetAll}
            className="mt-6 rounded-full bg-ink px-6 py-2.5 text-sm font-semibold text-white hover:bg-pine"
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === "list" ? (
        <div className="mt-8 space-y-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} variant="list" />
          ))}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 xl:gap-x-5">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} variant="grid" />
          ))}
        </div>
      )}

      {drawerOpen ? (
        <div
          className="fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Filter Products"
        >
          <div
            className="animate-fade-in fixed inset-0 bg-black/45 backdrop-blur-[2px]"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="animate-slide-left relative flex h-full w-full max-w-sm flex-col bg-white text-ink shadow-2xl">
            <div className="flex items-center justify-between border-b border-hairline px-6 py-4">
              <h2 className="font-display text-lg font-bold text-ink">
                Filter &amp; Refine
              </h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close filters"
                className="flex h-9 w-9 items-center justify-center rounded-full text-ink-secondary hover:bg-surface hover:text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-7 overflow-y-auto px-6 py-6">
              <div>
                <p className="text-xs font-bold tracking-[0.08em] text-ink-muted uppercase">
                  Offers
                </p>
                <label className="mt-3 flex cursor-pointer items-center gap-3 text-sm font-medium text-ink">
                  <input
                    type="checkbox"
                    checked={onSaleOnly}
                    onChange={(e) => setOnSaleOnly(e.target.checked)}
                    className="h-4 w-4 rounded border-hairline accent-pine"
                  />
                  <span>Archive Sale Only</span>
                </label>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold tracking-[0.08em] text-ink-muted uppercase">
                    Max Price
                  </p>
                  <span className="text-xs font-semibold tabular-nums text-ink">
                    Up to {formatMoney(maxPrice, currency)}
                  </span>
                </div>
                <input
                  type="range"
                  min={25}
                  max={maxCatalogPrice}
                  step={5}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="mt-3 w-full accent-pine"
                />
              </div>

              {facets.categories.length > 1 ? (
                <div>
                  <p className="text-xs font-bold tracking-[0.08em] text-ink-muted uppercase">
                    Category
                  </p>
                  <div className="mt-3 space-y-2.5">
                    {facets.categories.map(([cat, count]) => (
                      <label
                        key={cat}
                        className="flex cursor-pointer items-center justify-between text-sm text-ink"
                      >
                        <span className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={selectedCategories.includes(cat)}
                            onChange={() =>
                              toggleItem(selectedCategories, setSelectedCategories, cat)
                            }
                            className="h-4 w-4 rounded border-hairline accent-pine"
                          />
                          <span>{cat}</span>
                        </span>
                        <span className="text-xs tabular-nums text-ink-muted">
                          ({count})
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              ) : null}

              <div>
                <p className="text-xs font-bold tracking-[0.08em] text-ink-muted uppercase">
                  Color
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {facets.colors.map(([name, info]) => {
                    const active = selectedColors.includes(name);
                    return (
                      <button
                        key={name}
                        type="button"
                        onClick={() =>
                          toggleItem(selectedColors, setSelectedColors, name)
                        }
                        className={cn(
                          "flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-xs font-medium transition-colors",
                          active
                            ? "border-pine bg-pine/5 text-pine"
                            : "border-hairline text-ink hover:border-ink/40"
                        )}
                      >
                        <span
                          className="h-4 w-4 shrink-0 rounded border border-black/15"
                          style={{ backgroundColor: info.hex }}
                        />
                        <span className="truncate">{name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold tracking-[0.08em] text-ink-muted uppercase">
                  Size
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {facets.sizes.map((size) => {
                    const active = selectedSizes.includes(size);
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() =>
                          toggleItem(selectedSizes, setSelectedSizes, size)
                        }
                        className={cn(
                          "min-w-11 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                          active
                            ? "border-pine bg-pine text-white"
                            : "border-hairline text-ink hover:border-ink"
                        )}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-hairline px-6 py-4">
              <button
                type="button"
                onClick={resetAll}
                className="rounded-full border border-hairline py-3 text-sm font-semibold text-ink hover:border-ink"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-full bg-ink py-3 text-sm font-semibold text-white hover:bg-pine"
              >
                Show {filteredProducts.length} Items
              </button>
            </div>
          </aside>
        </div>
      ) : null}
    </div>
  );
}

function FilterChip({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-xs font-semibold text-ink">
      <span>{label}</span>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label} filter`}
        className="text-ink-muted hover:text-ink"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </span>
  );
}
