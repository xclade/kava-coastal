"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Check,
  Instagram,
  RotateCcw,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { useStore } from "@/context/store-context";
import type { CommunityPost, HomepageData } from "@/lib/xclade/types";

export function CommunityAndNewsletter({
  popularSearches,
  communityPosts,
}: {
  popularSearches: HomepageData["popularSearches"];
  communityPosts: CommunityPost[];
}) {
  const { applyPromoCode } = useStore();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) return;
    setSubscribed(true);
    await applyPromoCode("WELCOME15");
    setEmail("");
  };

  return (
    <>
      <section className="container-store py-12">
        <div className="mb-5 text-center">
          <p className="text-[11px] font-bold tracking-[0.12em] text-ink-muted uppercase">
            QUICK NAVIGATION
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-ink">
            Explore Popular Searches
          </h2>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {popularSearches.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="inline-flex items-center gap-2.5 rounded-full border border-hairline bg-white py-1.5 pl-1.5 pr-4 text-sm font-semibold text-ink transition-colors duration-150 hover:border-pine hover:bg-surface"
            >
              <span className="relative h-8 w-8 overflow-hidden rounded-full bg-surface">
                <Image
                  src={item.image}
                  alt={item.label}
                  fill
                  sizes="32px"
                  className="object-cover"
                />
              </span>
              <span>{item.label}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-hairline bg-surface/60 py-14">
        <div className="container-store">
          <div className="mb-7 flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-bold tracking-[0.12em] text-ink-muted uppercase">
                COMMUNITY ARCHIVE
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl">
                Spotted Along the Coast · {siteConfig.brand.instagramHandle}
              </h2>
            </div>
            <Link
              href="/collections/all"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-pine hover:underline"
            >
              <Instagram className="h-4 w-4" />
              <span>Follow {siteConfig.brand.instagramHandle}</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
            {communityPosts.map((post) => (
              <Link
                key={post.id}
                href={`/products/${post.productSlug}`}
                className="group relative aspect-square overflow-hidden rounded-2xl bg-stone"
              >
                <Image
                  src={post.image}
                  alt={post.caption}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                  className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/75 via-black/15 to-transparent p-3.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                  <p className="text-xs font-bold text-white">{post.handle}</p>
                  <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-white/85">
                    {post.caption}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-store py-12">
        <div className="grid grid-cols-1 gap-6 border-b border-hairline pb-12 md:grid-cols-3">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-surface text-pine">
              <Truck className="h-5 w-5" />
            </div>
            <h3 className="mt-3.5 font-display text-base font-bold text-ink">
              Free Express Shipping
            </h3>
            <p className="mt-1 max-w-xs text-sm text-ink-secondary">
              Complimentary carbon-neutral express shipping on every order over
              $120.
            </p>
          </div>

          <div className="flex flex-col items-center text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-surface text-pine">
              <RotateCcw className="h-5 w-5" />
            </div>
            <h3 className="mt-3.5 font-display text-base font-bold text-ink">
              30-Day Effortless Returns
            </h3>
            <p className="mt-1 max-w-xs text-sm text-ink-secondary">
              Free exchanges and pre-paid return labels within 30 days of
              delivery.
            </p>
          </div>

          <div className="flex flex-col items-center text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-surface text-pine">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="mt-3.5 font-display text-base font-bold text-ink">
              Secure Checkout &amp; Warranty
            </h3>
            <p className="mt-1 max-w-xs text-sm text-ink-secondary">
              Encrypted payments plus complimentary lifetime stitch and button
              repair.
            </p>
          </div>
        </div>
      </section>

      <section className="container-store pb-16">
        <div className="mx-auto max-w-2xl rounded-3xl bg-surface px-6 py-10 text-center sm:px-12">
          <p className="text-[11px] font-bold tracking-[0.14em] text-pine uppercase">
            STUDIO DISPATCH
          </p>
          <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Small-batch drops &amp; 15% off your first order
          </h2>
          <p className="mt-2 text-sm text-ink-secondary">
            Zero spam. One quiet weekly dispatch when new fabrics leave the
            loom.
          </p>

          {subscribed ? (
            <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-pine px-5 py-3 text-sm font-semibold text-white">
              <Check className="h-4 w-4 text-sand-gold" />
              <span>
                You&apos;re in — code{" "}
                <strong className="text-sand-gold">WELCOME15</strong> applied to
                your bag.
              </span>
            </div>
          ) : (
            <form
              onSubmit={(e) => void handleSubscribe(e)}
              className="mx-auto mt-6 flex max-w-md flex-col gap-2.5 sm:flex-row"
            >
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="h-12 flex-1 rounded-full border border-hairline bg-white px-5 text-sm text-ink placeholder:text-ink-muted outline-none focus:border-pine"
              />
              <button
                type="submit"
                className="h-12 shrink-0 rounded-full bg-ink px-7 text-sm font-semibold text-white transition-colors duration-150 hover:bg-pine"
              >
                Subscribe
              </button>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
