"use client";

import React, { useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Star } from "lucide-react";
import { useStore } from "@/context/store-context";
import type { CustomerStory, Product } from "@/lib/xclade/types";
import { formatMoney } from "@/lib/utils";

export function CustomerStories({
  stories,
  products,
}: {
  stories: CustomerStory[];
  products: Product[];
}) {
  const { currency } = useStore();
  const productBySlug = useMemo(
    () => new Map(products.map((p) => [p.slug, p])),
    [products]
  );

  return (
    <section className="bg-stone py-16">
      <div className="container-store">
        <div className="mb-8 flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-bold tracking-[0.14em] text-pine uppercase">
              WORN DAILY · 4.9 / 5 AVERAGE
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Field Notes from Our Community
            </h2>
          </div>
          <p className="text-sm text-ink-secondary">
            Unedited reviews from verified customers across 40+ states.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {stories.map((story, idx) => {
            const product =
              productBySlug.get(story.productSlug) ??
              products[idx % Math.max(1, products.length)];
            return (
              <article
                key={story.id}
                className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-xs"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface">
                  <Image
                    src={story.image}
                    alt={`${story.author} review photo`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center gap-0.5 text-pine">
                      {Array.from({ length: story.rating }).map((_, i) => (
                        <Star
                          key={i}
                          className="h-3.5 w-3.5 fill-pine text-pine"
                        />
                      ))}
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-ink">
                      &ldquo;{story.quote}&rdquo;
                    </p>

                    <div className="mt-4 flex items-center gap-1.5 text-xs">
                      <span className="font-semibold text-ink">
                        {story.author}
                      </span>
                      <span className="text-ink-muted">· {story.location}</span>
                      <BadgeCheck className="ml-auto h-4 w-4 text-success" />
                    </div>
                  </div>

                  {product ? (
                    <Link
                      href={`/products/${product.slug}`}
                      className="mt-5 flex items-center gap-3 border-t border-hairline pt-3.5 transition-colors hover:text-pine"
                    >
                      <div className="relative h-11 w-9 shrink-0 overflow-hidden rounded-md bg-surface">
                        <Image
                          src={product.gallery[0]}
                          alt={product.title}
                          fill
                          sizes="36px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-ink">
                          {product.title}
                        </p>
                        <p className="text-xs font-medium tabular-nums text-ink-muted">
                          {formatMoney(product.price, currency)}
                        </p>
                      </div>
                    </Link>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
