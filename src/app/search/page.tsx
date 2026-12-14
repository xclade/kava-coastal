import React from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { CollectionExplorer } from "@/components/collection/collection-explorer";
import { siteConfig } from "@/config/site";
import { xclade } from "@/lib/xclade";

export const metadata = {
  title: "Search Catalog",
  description: "Search across outerwear, sweaters, flannels, bottoms, and accessories.",
};

interface SearchPageProps {
  searchParams: Promise<{ q?: string; category?: string }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q = "", category = "all" } = await searchParams;
  const trimmedQuery = q.trim();
  const activeCategory = category || "all";

  const [products, homepage] = await Promise.all([
    xclade.getProducts({
      query: trimmedQuery || undefined,
      category: activeCategory !== "all" ? activeCategory : undefined,
    }),
    xclade.getHomepageData(),
  ]);

  const activeCategoryLabel =
    siteConfig.searchCategories.find((c) => c.value === activeCategory)?.label ??
    "All Categories";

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
        <span className="text-ink">Search</span>
      </nav>

      <header className="mx-auto max-w-2xl py-8 text-center">
        <p className="text-[11px] font-bold tracking-[0.14em] text-pine uppercase">
          CATALOG SEARCH
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          {trimmedQuery
            ? `Results for “${trimmedQuery}”`
            : activeCategory !== "all"
              ? activeCategoryLabel
              : "Search the Collection"}
        </h1>
        <p className="mt-2 text-sm text-ink-secondary">
          {trimmedQuery
            ? `Showing ${products.length} ${products.length === 1 ? "garment" : "garments"}${
                activeCategory !== "all" ? ` in ${activeCategoryLabel}` : ""
              }.`
            : "Search by garment name, fabric, silhouette, or colorway."}
        </p>

        <form
          action="/search"
          method="get"
          className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:rounded-full sm:border sm:border-hairline sm:bg-surface sm:p-1.5 sm:focus-within:border-pine sm:focus-within:bg-white"
        >
          <div className="flex flex-1 items-center gap-2.5 rounded-full border border-hairline bg-surface px-4 py-2.5 sm:border-0 sm:bg-transparent sm:py-1.5">
            <Search className="h-4 w-4 shrink-0 text-ink-muted" />
            <input
              type="search"
              name="q"
              defaultValue={trimmedQuery}
              placeholder="Search corduroy, merino sweater, puffer..."
              aria-label="Search catalog"
              className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-muted"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              name="category"
              defaultValue={activeCategory}
              aria-label="Filter search by category"
              className="flex-1 rounded-full border border-hairline bg-white px-4 py-2.5 text-xs font-semibold text-ink outline-none focus:border-pine sm:flex-none sm:border-0 sm:bg-transparent sm:py-2"
            >
              {siteConfig.searchCategories.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>

            <button
              type="submit"
              className="rounded-full bg-pine px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-pine-hover"
            >
              Search
            </button>
          </div>
        </form>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs font-medium text-ink-muted">Popular:</span>
          {homepage.popularSearches.map((item) => (
            <Link
              key={item.label}
              href={`/search?q=${encodeURIComponent(item.label)}`}
              className="rounded-full border border-hairline bg-white px-3 py-1 text-xs font-medium text-ink-secondary transition-colors hover:border-pine hover:text-pine"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </header>

      {products.length === 0 ? (
        <div className="my-8 rounded-3xl bg-surface px-6 py-16 text-center">
          <h2 className="font-display text-xl font-bold text-ink">
            No garments found for “{trimmedQuery}”
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-secondary">
            Try a broader keyword like “corduroy”, “sweater”, or “flannel”, or
            browse the full seasonal archive.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/search"
              className="rounded-full border border-hairline bg-white px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-ink"
            >
              Clear Search
            </Link>
            <Link
              href="/collections/all"
              className="inline-flex items-center gap-2 rounded-full bg-pine px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-pine-hover"
            >
              <span>Shop All Garments</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      ) : (
        <CollectionExplorer
          initialProducts={products}
          collectionTitle={trimmedQuery ? `“${trimmedQuery}”` : "the catalog"}
        />
      )}
    </div>
  );
}
