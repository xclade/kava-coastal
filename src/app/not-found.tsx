import React from "react";
import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container-store flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-surface text-pine">
        <Compass className="h-6 w-6" />
      </div>
      <p className="mt-5 text-xs font-bold tracking-[0.14em] text-pine uppercase">
        404 · PAGE NOT FOUND
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl">
        This page drifted off the coast.
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-secondary">
        The garment or collection you are looking for may have moved or sold out
        from the seasonal archive.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full bg-pine px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-pine-hover"
        >
          <span>Back to Home</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/collections/all"
          className="rounded-full border border-hairline bg-white px-6 py-3 text-sm font-semibold text-ink transition-colors hover:border-ink"
        >
          Shop All Garments
        </Link>
        <Link
          href="/search"
          className="rounded-full border border-hairline bg-white px-6 py-3 text-sm font-semibold text-ink transition-colors hover:border-ink"
        >
          Search Catalog
        </Link>
      </div>
    </div>
  );
}
