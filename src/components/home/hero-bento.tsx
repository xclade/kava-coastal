import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { HeroBentoCard } from "@/lib/xclade/types";

interface HeroBentoProps {
  cards: HeroBentoCard[];
}

export function HeroBento({ cards }: HeroBentoProps) {
  const [main, middle, topRight, bottomRight] = cards;
  if (!main || !middle || !topRight || !bottomRight) return null;

  return (
    <section className="container-store pt-5 pb-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:grid-rows-2">
        <Link
          href={main.href}
          className="group relative flex min-h-[380px] flex-col justify-end overflow-hidden rounded-2xl bg-pine p-7 sm:p-9 lg:col-span-6 lg:row-span-2 lg:min-h-[500px]"
        >
          <Image
            src={main.image}
            alt={main.title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent"
            aria-hidden="true"
          />
          <div className="relative z-10 max-w-md text-white">
            {main.eyebrow ? (
              <p className="text-[11px] font-bold tracking-[0.14em] text-sand-gold uppercase">
                {main.eyebrow}
              </p>
            ) : null}
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-5xl">
              {main.title}
            </h1>
            {main.subtitle ? (
              <p className="mt-2.5 text-sm leading-relaxed text-white/85 sm:text-base">
                {main.subtitle}
              </p>
            ) : null}
            <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink transition-colors duration-150 group-hover:bg-sand-gold">
              <span>{main.ctaLabel}</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
            </span>
          </div>
        </Link>

        <Link
          href={middle.href}
          className="group relative flex min-h-[450px] flex-col items-center justify-start overflow-hidden rounded-2xl bg-[#6B7F97] px-6 pt-6 pb-8 text-center sm:p-7 lg:col-span-3 lg:row-span-2 lg:min-h-[500px]"
        >
          <Image
            src={middle.image}
            alt={middle.title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 25vw"
            className="object-cover object-bottom transition-transform duration-300 ease-out group-hover:scale-[1.02]"
          />
          <div
            className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-transparent"
            aria-hidden="true"
          />
          <div className="relative z-10 text-white">
            {middle.eyebrow ? (
              <p className="text-[11px] font-bold tracking-[0.14em] text-white/90 uppercase">
                {middle.eyebrow}
              </p>
            ) : null}
            <h2 className="mt-1.5 font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
              {middle.title}
            </h2>
            <span className="mt-3.5 inline-flex items-center rounded-full bg-white px-5 py-2 text-xs font-semibold text-ink transition-colors duration-150 group-hover:bg-sand-gold">
              {middle.ctaLabel}
            </span>
          </div>
        </Link>

        <Link
          href={topRight.href}
          className="group relative flex min-h-[235px] flex-col justify-between overflow-hidden rounded-2xl bg-[#9F8A77] p-6 lg:col-span-3 lg:row-span-1"
        >
          <Image
            src={topRight.image}
            alt={topRight.title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 25vw"
            className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-black/45 via-black/15 to-transparent"
            aria-hidden="true"
          />
          <div className="relative z-10 max-w-[65%] text-white">
            {topRight.eyebrow ? (
              <p className="text-[10px] font-bold tracking-[0.14em] text-white/85 uppercase">
                {topRight.eyebrow}
              </p>
            ) : null}
            <h2 className="mt-1.5 font-display text-xl font-bold leading-tight">
              {topRight.title}
            </h2>
            {topRight.subtitle ? (
              <p className="mt-1 text-xs font-medium text-white/90">
                {topRight.subtitle}
              </p>
            ) : null}
          </div>
          <span className="relative z-10 mt-4 inline-flex w-fit items-center rounded-full bg-white px-4 py-2 text-xs font-semibold text-ink transition-colors duration-150 group-hover:bg-sand-gold">
            {topRight.ctaLabel}
          </span>
        </Link>

        <Link
          href={bottomRight.href}
          className="group relative flex min-h-[235px] flex-col justify-between overflow-hidden rounded-2xl bg-[#849088] p-6 lg:col-span-3 lg:row-span-1"
        >
          <Image
            src={bottomRight.image}
            alt={bottomRight.title}
            fill
            sizes="(max-width: 1024px) 100vw, 25vw"
            className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-black/40 via-black/15 to-transparent"
            aria-hidden="true"
          />
          <div className="relative z-10 max-w-[65%] text-white">
            {bottomRight.eyebrow ? (
              <p className="text-[10px] font-bold tracking-[0.14em] text-white/85 uppercase">
                {bottomRight.eyebrow}
              </p>
            ) : null}
            <h2 className="mt-1.5 font-display text-xl font-bold leading-tight">
              {bottomRight.title}
            </h2>
            {bottomRight.subtitle ? (
              <p className="mt-1 text-xs font-medium text-white/90">
                {bottomRight.subtitle}
              </p>
            ) : null}
          </div>
          <span className="relative z-10 mt-4 inline-flex w-fit items-center rounded-full bg-white px-4 py-2 text-xs font-semibold text-ink transition-colors duration-150 group-hover:bg-sand-gold">
            {bottomRight.ctaLabel}
          </span>
        </Link>
      </div>
    </section>
  );
}
