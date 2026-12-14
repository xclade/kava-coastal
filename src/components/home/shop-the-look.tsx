"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, ShoppingBag } from "lucide-react";
import { useStore } from "@/context/store-context";
import type { LookbookBundle, Product } from "@/lib/xclade/types";
import { cn, formatMoney } from "@/lib/utils";

interface ShopTheLookProps {
  lookbook: LookbookBundle;
  products: Product[];
}

export function ShopTheLook({ lookbook, products }: ShopTheLookProps) {
  const { addManyToCart, busyCart, currency } = useStore();
  const [activePinId, setActivePinId] = useState<string>(
    lookbook.hotspots[0]?.id ?? ""
  );

  const items = useMemo(() => {
    const bySlug = new Map(products.map((p) => [p.slug, p]));
    return lookbook.hotspots
      .map((pin, idx) => {
        const product = bySlug.get(pin.productSlug) ?? products[idx];
        if (!product) return null;
        return { pin, product };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  }, [lookbook.hotspots, products]);

  const [selections, setSelections] = useState<
    Record<string, { color: string; size: string }>
  >(() => {
    const initial: Record<string, { color: string; size: string }> = {};
    for (const pin of lookbook.hotspots) {
      initial[pin.id] = {
        color: pin.defaultColor,
        size: pin.defaultSize,
      };
    }
    return initial;
  });

  const bundleSubtotal = useMemo(
    () => items.reduce((sum, entry) => sum + entry.product.price, 0),
    [items]
  );

  const discountedTotal = useMemo(
    () =>
      Math.round(
        bundleSubtotal * (1 - lookbook.bundleDiscountPercent / 100) * 100
      ) / 100,
    [bundleSubtotal, lookbook.bundleDiscountPercent]
  );

  const handleAddBundle = () => {
    void addManyToCart(
      items.map(({ pin, product }) => ({
        product,
        color: selections[pin.id]?.color ?? product.colors[0]?.name,
        size: selections[pin.id]?.size ?? product.sizes[0],
        quantity: 1,
      })),
      "LOOK10"
    );
  };

  return (
    <section className="container-store py-12">
      <div className="grid grid-cols-1 overflow-hidden rounded-3xl bg-stone lg:grid-cols-12">
        <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-7 lg:p-12">
          <div>
            <p className="text-[11px] font-bold tracking-[0.14em] text-pine uppercase">
              {lookbook.eyebrow}
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {lookbook.title}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-secondary">
              {lookbook.subtitle}
            </p>

            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {items.map(({ pin, product }, idx) => {
                const isSelected = activePinId === pin.id;
                const sel = selections[pin.id] ?? {
                  color: product.colors[0]?.name ?? "Default",
                  size: product.sizes[0] ?? "OS",
                };
                const studioThumb = product.gallery[0];

                return (
                  <div
                    key={pin.id}
                    onMouseEnter={() => setActivePinId(pin.id)}
                    className={cn(
                      "flex flex-col rounded-2xl border bg-white p-3 transition-all duration-150",
                      isSelected
                        ? "border-pine ring-2 ring-pine/15"
                        : "border-transparent hover:border-ink/20"
                    )}
                  >
                    <Link
                      href={`/products/${product.slug}`}
                      className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-surface"
                    >
                      <Image
                        src={studioThumb}
                        alt={product.title}
                        fill
                        sizes="(max-width: 640px) 100vw, 220px"
                        className="object-cover"
                      />
                      <span className="absolute top-2 left-2 flex h-6 w-6 items-center justify-center rounded-full bg-pine text-[11px] font-bold text-white tabular-nums">
                        {idx + 1}
                      </span>
                    </Link>

                    <div className="mt-3 flex flex-1 flex-col">
                      <p className="text-[10px] font-bold tracking-[0.08em] text-ink-muted uppercase">
                        {product.category}
                      </p>
                      <Link
                        href={`/products/${product.slug}`}
                        className="mt-0.5 line-clamp-1 text-sm font-semibold text-ink hover:text-pine"
                      >
                        {product.title}
                      </Link>
                      <p className="mt-1 text-sm font-semibold tabular-nums text-ink-secondary">
                        {formatMoney(product.price, currency)}
                      </p>

                      <div className="mt-3 space-y-1.5">
                        <select
                          aria-label={`Color for ${product.title}`}
                          value={
                            product.colors.some((c) => c.name === sel.color)
                              ? sel.color
                              : product.colors[0]?.name
                          }
                          onChange={(e) =>
                            setSelections((prev) => ({
                              ...prev,
                              [pin.id]: { ...sel, color: e.target.value },
                            }))
                          }
                          className="w-full rounded-lg border border-hairline bg-surface px-2.5 py-1.5 text-xs font-medium text-ink outline-none focus:border-pine"
                        >
                          {product.colors.map((c) => (
                            <option key={c.name} value={c.name}>
                              {c.name}
                            </option>
                          ))}
                        </select>

                        <select
                          aria-label={`Size for ${product.title}`}
                          value={
                            product.sizes.includes(sel.size)
                              ? sel.size
                              : product.sizes[0]
                          }
                          onChange={(e) =>
                            setSelections((prev) => ({
                              ...prev,
                              [pin.id]: { ...sel, size: e.target.value },
                            }))
                          }
                          className="w-full rounded-lg border border-hairline bg-surface px-2.5 py-1.5 text-xs font-medium text-ink outline-none focus:border-pine"
                        >
                          {product.sizes.map((s) => (
                            <option key={s} value={s}>
                              Size: {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-black/10 pt-6 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-pine px-2.5 py-0.5 text-[11px] font-semibold text-sand-gold">
                  <Check className="h-3 w-3" />
                  Save {lookbook.bundleDiscountPercent}% with code LOOK10
                </span>
              </div>
              <div className="mt-1.5 flex items-baseline gap-2.5 tabular-nums">
                <span className="font-display text-2xl font-bold text-ink">
                  {formatMoney(discountedTotal, currency)}
                </span>
                <span className="text-sm text-ink-muted line-through">
                  {formatMoney(bundleSubtotal, currency)}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={busyCart}
              onClick={handleAddBundle}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-7 py-3.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-pine disabled:opacity-50 sm:w-auto"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Add Complete Look ({items.length})</span>
            </button>
          </div>
        </div>

        <div className="relative min-h-[460px] lg:col-span-5 lg:min-h-full">
          <Image
            src={lookbook.image}
            alt={lookbook.title}
            fill
            sizes="(max-width: 1024px) 100vw, 42vw"
            className="object-cover"
          />

          {items.map(({ pin, product }, idx) => {
            const isActive = activePinId === pin.id;
            return (
              <button
                key={pin.id}
                type="button"
                onClick={() => setActivePinId(pin.id)}
                aria-label={`Highlight ${product.title}`}
                style={{ left: `${pin.xPercent}%`, top: `${pin.yPercent}%` }}
                className={cn(
                  "absolute -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border-2 text-xs font-bold shadow-md transition-transform duration-150",
                  isActive
                    ? "scale-110 border-white bg-pine text-sand-gold"
                    : "border-white/90 bg-white/90 text-ink hover:scale-105"
                )}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
