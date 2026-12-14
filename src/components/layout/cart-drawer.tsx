"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Check,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Truck,
  X,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { useStore } from "@/context/store-context";
import type { Product } from "@/lib/xclade/types";
import { cn, formatMoney } from "@/lib/utils";

interface CartDrawerProps {
  upsellProducts: Product[];
}

export function CartDrawer({ upsellProducts }: CartDrawerProps) {
  const {
    items,
    itemCount,
    discountAmount,
    total,
    promoCode,
    promoLabel,
    orderNote,
    setOrderNote,
    isCartOpen,
    closeCart,
    busyCart,
    currency,
    updateQuantity,
    removeFromCart,
    addToCart,
    applyPromoCode,
    removePromoCode,
  } = useStore();

  const [activeTool, setActiveTool] = useState<"none" | "note" | "promo">("none");
  const [promoInput, setPromoInput] = useState("");
  const [promoFeedback, setPromoFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const freeShippingRemaining = Math.max(
    0,
    siteConfig.shipping.freeThreshold - total
  );
  const shippingProgress = Math.min(
    100,
    Math.round((total / siteConfig.shipping.freeThreshold) * 100)
  );

  const recommended = useMemo(() => {
    const inCartIds = new Set(items.map((i) => i.productId));
    return upsellProducts.filter((p) => !inCartIds.has(p.id)).slice(0, 4);
  }, [items, upsellProducts]);

  if (!isCartOpen) return null;

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await applyPromoCode(promoInput);
    setPromoFeedback(res);
    if (res.ok) setPromoInput("");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <div
        className="animate-fade-in fixed inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={closeCart}
      />

      <aside className="animate-slide-right relative flex h-full w-full max-w-[440px] flex-col bg-white text-ink shadow-2xl">
        <div className="bg-pine px-5 py-2.5 text-center text-xs font-medium text-white/95">
          {siteConfig.shipping.announcement}
        </div>

        <div className="flex items-center justify-between border-b border-hairline px-6 py-4">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-xl font-bold text-ink">
              Your Bag
            </h2>
            <span className="rounded-full bg-surface px-2.5 py-0.5 text-xs font-semibold tabular-nums text-ink-secondary">
              {itemCount}
            </span>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close bag"
            className="flex h-9 w-9 items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-surface hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-hairline bg-surface/60 px-6 py-3.5">
          <div className="flex items-center gap-2 text-xs font-medium">
            <Truck
              className={cn(
                "h-4 w-4 shrink-0",
                freeShippingRemaining === 0 ? "text-success" : "text-pine"
              )}
            />
            {freeShippingRemaining === 0 ? (
              <span className="font-semibold text-success">
                Complimentary express shipping unlocked.
              </span>
            ) : (
              <span className="text-ink-secondary">
                Add{" "}
                <strong className="font-semibold text-ink tabular-nums">
                  {formatMoney(freeShippingRemaining, currency)}
                </strong>{" "}
                more for free express shipping.
              </span>
            )}
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-hairline">
            <div
              className="h-full rounded-full bg-success transition-all duration-300"
              style={{ width: `${shippingProgress}%` }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-surface text-ink-muted">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-ink">
                Your bag is empty
              </h3>
              <p className="mt-1 max-w-xs text-sm text-ink-secondary">
                Explore small-batch coastal outerwear, organic knits, and daily layers.
              </p>
              <Link
                href="/collections/all"
                onClick={closeCart}
                className="mt-6 rounded-full bg-pine px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-pine-hover"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              {items.map((item) => (
                <div
                  key={item.key}
                  className="flex gap-4 border-b border-hairline pb-5 last:border-b-0 last:pb-0"
                >
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={closeCart}
                    className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-surface"
                  >
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={closeCart}
                          className="text-sm font-semibold text-ink hover:text-pine"
                        >
                          {item.title}
                        </Link>
                        <p className="mt-0.5 text-xs text-ink-muted">
                          {item.color} · Size {item.size}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={busyCart}
                        onClick={() => void removeFromCart(item.key)}
                        aria-label={`Remove ${item.title}`}
                        className="rounded-full p-1 text-ink-muted transition-colors hover:bg-surface hover:text-ink disabled:opacity-40"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-hairline">
                        <button
                          type="button"
                          disabled={busyCart}
                          onClick={() =>
                            void updateQuantity(item.key, item.quantity - 1)
                          }
                          aria-label="Decrease quantity"
                          className="flex h-7 w-7 items-center justify-center text-ink-secondary hover:text-ink disabled:opacity-40"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-7 text-center text-xs font-semibold tabular-nums text-ink">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={busyCart}
                          onClick={() =>
                            void updateQuantity(item.key, item.quantity + 1)
                          }
                          aria-label="Increase quantity"
                          className="flex h-7 w-7 items-center justify-center text-ink-secondary hover:text-ink disabled:opacity-40"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="text-sm font-semibold tabular-nums text-ink">
                        {formatMoney(item.price * item.quantity, currency)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {recommended.length > 0 ? (
            <div className="mt-8 border-t border-hairline pt-6">
              <h3 className="text-xs font-semibold tracking-[0.08em] text-ink-muted uppercase">
                Pair Well With
              </h3>
              <div className="no-scrollbar mt-3 flex gap-3 overflow-x-auto pb-1">
                {recommended.map((product) => (
                  <div
                    key={product.id}
                    className="flex w-44 shrink-0 flex-col rounded-xl border border-hairline p-2.5"
                  >
                    <Link
                      href={`/products/${product.slug}`}
                      onClick={closeCart}
                      className="relative aspect-[4/5] w-full overflow-hidden rounded-lg bg-surface"
                    >
                      <Image
                        src={product.gallery[0]}
                        alt={product.title}
                        fill
                        sizes="176px"
                        className="object-cover"
                      />
                    </Link>
                    <p className="mt-2 truncate text-xs font-semibold text-ink">
                      {product.title}
                    </p>
                    <div className="mt-1.5 flex items-center justify-between">
                      <span className="text-xs font-semibold tabular-nums text-ink-secondary">
                        {formatMoney(product.price, currency)}
                      </span>
                      <button
                        type="button"
                        disabled={busyCart}
                        onClick={() =>
                          void addToCart({
                            product,
                            size: product.sizes[1] ?? product.sizes[0],
                            openDrawer: true,
                          })
                        }
                        className="rounded-full bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink transition-colors hover:bg-pine hover:text-white disabled:opacity-40"
                      >
                        + Add
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {items.length > 0 ? (
          <div className="border-t border-hairline bg-white px-6 py-4">
            <div className="mb-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setActiveTool(activeTool === "promo" ? "none" : "promo")
                }
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                  activeTool === "promo" || promoCode
                    ? "border-pine bg-pine/5 text-pine"
                    : "border-hairline text-ink-secondary hover:border-ink"
                )}
              >
                <Tag className="h-3.5 w-3.5" />
                <span>{promoCode ? `Code: ${promoCode}` : "Add Promo Code"}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setActiveTool(activeTool === "note" ? "none" : "note")
                }
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                  activeTool === "note" || orderNote
                    ? "border-pine bg-pine/5 text-pine"
                    : "border-hairline text-ink-secondary hover:border-ink"
                )}
              >
                <span>{orderNote ? "Edit Order Note" : "Order Note"}</span>
              </button>
            </div>

            {activeTool === "promo" ? (
              <form
                onSubmit={(e) => void handleApplyPromo(e)}
                className="mb-3 rounded-xl bg-surface p-3"
              >
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Try COAST20 or WELCOME15"
                    className="min-w-0 flex-1 rounded-lg border border-hairline bg-white px-3 py-1.5 text-xs text-ink outline-none focus:border-pine"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-pine px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-pine-hover"
                  >
                    Apply
                  </button>
                </div>
                {promoFeedback ? (
                  <p
                    className={cn(
                      "mt-1.5 text-[11px] font-medium",
                      promoFeedback.ok ? "text-success" : "text-sale"
                    )}
                  >
                    {promoFeedback.message}
                  </p>
                ) : null}
              </form>
            ) : null}

            {activeTool === "note" ? (
              <div className="mb-3 rounded-xl bg-surface p-3">
                <textarea
                  rows={2}
                  value={orderNote}
                  onChange={(e) => setOrderNote(e.target.value)}
                  placeholder="Gift note or delivery instructions..."
                  className="w-full resize-none rounded-lg border border-hairline bg-white px-3 py-2 text-xs text-ink outline-none focus:border-pine"
                />
              </div>
            ) : null}

            <div className="space-y-1.5 text-sm">
              {discountAmount > 0 && promoCode ? (
                <div className="flex items-center justify-between text-xs text-success">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Check className="h-3.5 w-3.5" />
                    {promoLabel} ({promoCode})
                    <button
                      type="button"
                      onClick={() => void removePromoCode()}
                      className="ml-1 text-ink-muted underline hover:text-ink"
                    >
                      Remove
                    </button>
                  </span>
                  <span className="font-semibold tabular-nums">
                    -{formatMoney(discountAmount, currency)}
                  </span>
                </div>
              ) : null}

              <div className="flex items-baseline justify-between">
                <span className="font-semibold text-ink">Estimated total</span>
                <span className="font-display text-lg font-bold tabular-nums text-ink">
                  {formatMoney(total, currency)}
                </span>
              </div>
              <p className="text-xs text-ink-muted">
                Taxes and shipping calculated at checkout.
              </p>
            </div>

            <div className="mt-4 grid grid-cols-5 gap-2.5">
              <button
                type="button"
                onClick={closeCart}
                className="col-span-2 rounded-full border border-hairline py-3 text-xs font-semibold text-ink transition-colors hover:border-ink"
              >
                Continue
              </button>
              <Link
                href="/checkout"
                onClick={closeCart}
                className="col-span-3 flex items-center justify-center rounded-full bg-ink py-3 text-sm font-semibold text-white transition-colors hover:bg-pine"
              >
                Check Out
              </Link>
            </div>
          </div>
        ) : null}
      </aside>
    </div>
  );
}
