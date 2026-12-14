"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  ChevronRight,
  Heart,
  MapPin,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { siteConfig, type CurrencyCode } from "@/config/site";
import { useStore } from "@/context/store-context";
import type { Collection, Product } from "@/lib/xclade/types";
import { cn, formatMoney } from "@/lib/utils";

interface HeaderProps {
  products: Product[];
  collections: Collection[];
}

const MEGA_MENU_GROUPS = [
  {
    id: "outerwear",
    label: "Outerwear & Jackets",
    description: "Structured organic corduroy and matte recycled puffers.",
    href: "/collections/jackets",
    featuredSlugs: [
      "carmel-corduroy-chore-jacket",
      "marin-hooded-puffer",
      "sierra-quilted-overshirt",
    ],
  },
  {
    id: "knits",
    label: "Sweaters & Fleece",
    description: "5-gauge merino wool, waffle thermals, and 460 GSM French terry.",
    href: "/collections/sweaters",
    featuredSlugs: [
      "big-sur-fisherman-sweater",
      "dune-waffle-knit-crew",
      "pacific-french-terry-crew",
    ],
  },
  {
    id: "tops-bottoms",
    label: "Flannels, Tees & Pants",
    description: "Double-brushed yarn-dyed overshirts and relaxed corduroy trousers.",
    href: "/collections/flannels",
    featuredSlugs: [
      "canyon-brushed-flannel",
      "point-reyes-heavyweight-tee",
      "solano-corduroy-trouser",
    ],
  },
  {
    id: "accessories",
    label: "Hats, Beanies & Socks",
    description: "Logo-free coastal headwear and American-made merino socks.",
    href: "/collections/accessories",
    featuredSlugs: [
      "pine-corduroy-six-panel-cap",
      "mendocino-merino-watch-cap",
      "coastline-merino-crew-socks",
    ],
  },
];

export function Header({ products, collections }: HeaderProps) {
  const router = useRouter();
  const {
    itemCount,
    openCart,
    wishlistIds,
    currency,
    setCurrency,
    customer,
    isSearchOpen,
    openSearch,
    closeSearch,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [searchCategory, setSearchCategory] = useState("all");
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [activeMegaGroup, setActiveMegaGroup] = useState(MEGA_MENU_GROUPS[0].id);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const megaMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isSearchOpen) searchInputRef.current?.focus();
  }, [isSearchOpen]);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        closeSearch();
        setCategoryMenuOpen(false);
      }
      if (
        megaMenuRef.current &&
        !megaMenuRef.current.contains(e.target as Node)
      ) {
        setMegaMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [closeSearch]);

  const productBySlug = useMemo(
    () => new Map(products.map((p) => [p.slug, p])),
    [products]
  );

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products
      .filter((p) => {
        if (
          searchCategory !== "all" &&
          p.categorySlug !== searchCategory &&
          !p.collectionSlugs.includes(searchCategory)
        ) {
          return false;
        }
        if (!q) return true;
        return (
          p.title.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.colors.some((c) => c.name.toLowerCase().includes(q))
        );
      })
      .slice(0, 5);
  }, [products, searchQuery, searchCategory]);

  const matchingCollections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return collections
      .filter((c) => c.slug !== "all")
      .filter(
        (c) =>
          !q ||
          c.title.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [collections, searchQuery]);

  const activeGroup =
    MEGA_MENU_GROUPS.find((g) => g.id === activeMegaGroup) ??
    MEGA_MENU_GROUPS[0];

  const featuredProductsForGroup = useMemo(() => {
    const picked = activeGroup.featuredSlugs
      .map((slug) => productBySlug.get(slug))
      .filter((p): p is Product => Boolean(p));
    return picked.length > 0 ? picked : products.slice(0, 3);
  }, [activeGroup, productBySlug, products]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    if (searchCategory !== "all") params.set("category", searchCategory);
    closeSearch();
    router.push(`/search${params.toString() ? `?${params.toString()}` : ""}`);
  };

  return (
    <header className="sticky top-0 z-40 bg-pine text-white shadow-xs">
      {/* Utility Top Bar */}
      <div className="hidden border-b border-pine-border lg:block">
        <div className="container-store flex h-9 items-center justify-between text-xs text-white/80">
          <div className="flex items-center gap-5">
            {siteConfig.utilityLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="transition-colors duration-150 hover:text-white"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <p className="font-medium tracking-wide text-white/95">
            {siteConfig.shipping.announcement}
          </p>

          <div className="flex items-center gap-4">
            <label className="sr-only" htmlFor="header-currency">
              Currency
            </label>
            <select
              id="header-currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="cursor-pointer bg-transparent text-xs font-medium text-white/90 outline-none hover:text-white"
            >
              {siteConfig.currencies.map((c) => (
                <option key={c.code} value={c.code} className="text-ink">
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="container-store flex h-16 items-center justify-between gap-4 lg:h-[72px]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className="flex h-10 w-10 items-center justify-center rounded-full text-white/90 transition-colors hover:bg-pine-hover lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link
            href="/"
            className="flex items-baseline gap-0.5 font-display text-2xl font-bold tracking-tight text-white"
          >
            <span>{siteConfig.brand.name}</span>
            <span className="text-sm font-semibold text-sand-gold">®</span>
          </Link>
        </div>

        {/* Single-Line Pill Search with Custom Category Picker */}
        <div
          ref={searchContainerRef}
          className="relative hidden max-w-2xl flex-1 lg:block"
        >
          <form
            onSubmit={handleSearchSubmit}
            className="flex h-11 w-full items-center rounded-full bg-white text-ink shadow-xs ring-1 ring-white/10 transition-shadow focus-within:ring-2 focus-within:ring-sand-gold"
          >
            <div className="relative flex h-full shrink-0 items-center border-r border-hairline">
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={categoryMenuOpen}
                onClick={() => setCategoryMenuOpen((prev) => !prev)}
                className="flex h-full items-center gap-2 rounded-l-full pl-4 pr-3.5 text-xs font-semibold whitespace-nowrap text-ink transition-colors hover:bg-surface/70"
              >
                <span>
                  {siteConfig.searchCategories.find(
                    (c) => c.value === searchCategory
                  )?.label ?? "All Categories"}
                </span>
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 text-ink-muted transition-transform duration-150",
                    categoryMenuOpen && "rotate-180"
                  )}
                />
              </button>

              {categoryMenuOpen ? (
                <ul
                  role="listbox"
                  aria-label="Search category"
                  className="animate-pop-in absolute top-[calc(100%+8px)] left-0 z-50 w-48 overflow-hidden rounded-xl border border-hairline bg-white py-1.5 shadow-lg"
                >
                  {siteConfig.searchCategories.map((cat) => (
                    <li
                      key={cat.value}
                      role="option"
                      aria-selected={searchCategory === cat.value}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSearchCategory(cat.value);
                          setCategoryMenuOpen(false);
                        }}
                        className={cn(
                          "flex w-full items-center justify-between px-3.5 py-2 text-left text-xs font-medium transition-colors",
                          searchCategory === cat.value
                            ? "bg-surface font-semibold text-pine"
                            : "text-ink hover:bg-surface/60"
                        )}
                      >
                        <span>{cat.label}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>

            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onFocus={openSearch}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (!isSearchOpen) openSearch();
              }}
              placeholder="Search jackets, fisherman knits, corduroy..."
              className="h-full min-w-0 flex-1 bg-transparent px-4 text-sm text-ink placeholder:text-ink-muted outline-none"
            />

            <kbd className="mr-2 hidden rounded border border-hairline bg-surface px-1.5 py-0.5 font-sans text-[11px] font-medium text-ink-muted xl:inline-block">
              ⌘K
            </kbd>

            <button
              type="submit"
              aria-label="Search catalog"
              className="mr-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-pine text-white transition-colors hover:bg-pine-hover"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>

          {isSearchOpen ? (
            <div className="animate-pop-in absolute top-[calc(100%+10px)] left-0 right-0 z-50 overflow-hidden rounded-2xl border border-hairline bg-white text-ink shadow-xl">
              <div className="grid grid-cols-12 divide-x divide-hairline">
                <div className="col-span-8 p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-[0.08em] text-ink-muted uppercase">
                      {searchQuery.trim()
                        ? `Matching Products (${searchMatches.length})`
                        : "Popular Garments"}
                    </span>
                    <Link
                      href={
                        searchQuery.trim()
                          ? `/search?q=${encodeURIComponent(searchQuery.trim())}`
                          : "/collections/all"
                      }
                      onClick={closeSearch}
                      className="text-xs font-semibold text-pine hover:underline"
                    >
                      View all results
                    </Link>
                  </div>

                  {searchMatches.length === 0 ? (
                    <div className="py-10 text-center">
                      <p className="text-sm font-medium text-ink">
                        No products match &ldquo;{searchQuery}&rdquo;
                      </p>
                      <p className="mt-1 text-xs text-ink-muted">
                        Try searching for corduroy, flannel, puffer, or merino.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-2">
                      {searchMatches.map((product) => (
                        <Link
                          key={product.id}
                          href={`/products/${product.slug}`}
                          onClick={closeSearch}
                          className="flex items-center gap-3.5 rounded-xl p-2 transition-colors hover:bg-surface"
                        >
                          <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded-lg bg-surface">
                            <Image
                              src={product.gallery[0]}
                              alt={product.title}
                              fill
                              sizes="44px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
                              {product.category}
                            </p>
                            <p className="truncate text-sm font-semibold text-ink">
                              {product.title}
                            </p>
                          </div>
                          <span className="text-sm font-semibold tabular-nums text-ink">
                            {formatMoney(product.price, currency)}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                <div className="col-span-4 bg-surface/50 p-5">
                  <p className="text-xs font-semibold tracking-[0.08em] text-ink-muted uppercase">
                    Collections
                  </p>
                  <ul className="mt-3 space-y-1.5">
                    {matchingCollections.map((col) => (
                      <li key={col.slug}>
                        <Link
                          href={`/collections/${col.slug}`}
                          onClick={closeSearch}
                          className="flex items-center justify-between rounded-lg px-2.5 py-2 text-sm font-medium text-ink transition-colors hover:bg-white"
                        >
                          <span>{col.title}</span>
                          <ChevronRight className="h-3.5 w-3.5 text-ink-muted" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link
            href="/search"
            aria-label="Search"
            className="flex h-10 w-10 items-center justify-center rounded-full text-white/90 transition-colors hover:bg-pine-hover lg:hidden"
          >
            <Search className="h-5 w-5" />
          </Link>

          <Link
            href="/stores"
            className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-white/90 transition-colors hover:bg-pine-hover hover:text-white xl:inline-flex"
          >
            <MapPin className="h-4 w-4 text-sand-gold" />
            <span>Stores</span>
          </Link>

          <Link
            href="/account"
            aria-label="Account"
            className="hidden items-center gap-1.5 rounded-full px-2.5 py-2 text-sm font-medium text-white/90 transition-colors hover:bg-pine-hover hover:text-white sm:inline-flex"
          >
            <User className="h-4 w-4" />
            <span className="hidden md:inline">
              {customer ? customer.first_name || "Account" : "Sign In"}
            </span>
          </Link>

          <Link
            href="/wishlist"
            aria-label="Saved items"
            className="relative flex h-10 items-center gap-1.5 rounded-full px-2.5 text-sm font-medium text-white/90 transition-colors hover:bg-pine-hover hover:text-white"
          >
            <Heart className="h-[18px] w-[18px]" />
            {wishlistIds.length > 0 ? (
              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-sand-gold px-1 text-[10px] font-bold text-pine tabular-nums">
                {wishlistIds.length}
              </span>
            ) : null}
          </Link>

          <button
            type="button"
            onClick={openCart}
            aria-label={`Open shopping bag, ${itemCount} items`}
            className="relative inline-flex h-10 items-center gap-2 rounded-full bg-white px-3.5 text-sm font-semibold text-pine transition-colors duration-150 hover:bg-sand-gold"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Bag</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-pine px-1.5 text-[11px] font-bold text-white tabular-nums">
              {itemCount}
            </span>
          </button>
        </div>
      </div>

      {/* Desktop Secondary Nav + 2-Pane Mega Menu */}
      <div
        ref={megaMenuRef}
        className="relative hidden border-t border-pine-border lg:block"
      >
        <div className="container-store flex h-11 items-center justify-between">
          <nav aria-label="Primary" className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setMegaMenuOpen((prev) => !prev)}
              aria-expanded={megaMenuOpen}
              className={cn(
                "inline-flex items-center gap-1.5 text-sm font-semibold transition-colors duration-150",
                megaMenuOpen
                  ? "text-sand-gold"
                  : "text-white hover:text-sand-gold"
              )}
            >
              <span>Shop By Category</span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 transition-transform duration-150",
                  megaMenuOpen && "rotate-180"
                )}
              />
            </button>

            <span className="h-4 w-px bg-pine-border" aria-hidden="true" />

            {siteConfig.mainNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMegaMenuOpen(false)}
                className={cn(
                  "text-sm font-medium transition-colors duration-150",
                  "highlight" in item && item.highlight
                    ? "font-semibold text-sand-gold underline decoration-sand-gold/50 underline-offset-4 hover:decoration-sand-gold"
                    : "text-white/90 hover:text-white"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <Link
            href="/collections/all"
            className="text-xs font-semibold tracking-wider text-white/75 uppercase transition-colors hover:text-white"
          >
            Shop All ({products.length})
          </Link>
        </div>

        {megaMenuOpen ? (
          <div className="animate-fade-in absolute inset-x-0 top-full z-50 border-b border-hairline bg-white text-ink shadow-xl">
            <div className="container-store grid grid-cols-12 gap-8 py-8">
              <div className="col-span-3 flex flex-col gap-1 border-r border-hairline pr-6">
                <p className="mb-2 px-3 text-[11px] font-semibold tracking-[0.08em] text-ink-muted uppercase">
                  Departments
                </p>
                {MEGA_MENU_GROUPS.map((group) => (
                  <button
                    key={group.id}
                    type="button"
                    onMouseEnter={() => setActiveMegaGroup(group.id)}
                    onClick={() => setActiveMegaGroup(group.id)}
                    className={cn(
                      "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-colors",
                      activeGroup.id === group.id
                        ? "bg-surface text-pine"
                        : "text-ink-secondary hover:bg-surface/60 hover:text-ink"
                    )}
                  >
                    <span>{group.label}</span>
                    <ChevronRight className="h-4 w-4 text-ink-muted" />
                  </button>
                ))}
                <Link
                  href="/collections/all"
                  onClick={() => setMegaMenuOpen(false)}
                  className="mt-3 inline-flex items-center gap-1.5 px-3.5 text-xs font-semibold text-pine hover:underline"
                >
                  <span>Browse full archive</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="col-span-9">
                <div className="mb-5 flex items-end justify-between">
                  <div>
                    <h3 className="font-display text-lg font-bold text-ink">
                      {activeGroup.label}
                    </h3>
                    <p className="mt-0.5 text-sm text-ink-secondary">
                      {activeGroup.description}
                    </p>
                  </div>
                  <Link
                    href={activeGroup.href}
                    onClick={() => setMegaMenuOpen(false)}
                    className="rounded-full border border-hairline px-4 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-ink"
                  >
                    Shop All {activeGroup.label.split(" ")[0]}
                  </Link>
                </div>

                <div className="grid grid-cols-3 gap-5">
                  {featuredProductsForGroup.map((p) => (
                    <Link
                      key={p.id}
                      href={`/products/${p.slug}`}
                      onClick={() => setMegaMenuOpen(false)}
                      className="group flex items-center gap-4 rounded-xl border border-hairline p-3 transition-colors hover:border-ink/30 hover:bg-surface/40"
                    >
                      <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-surface">
                        <Image
                          src={p.gallery[0]}
                          alt={p.title}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
                          {p.category}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-sm font-semibold text-ink group-hover:text-pine">
                          {p.title}
                        </p>
                        <p className="mt-1.5 text-sm font-semibold tabular-nums text-ink-secondary">
                          {formatMoney(p.price, currency)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen ? (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div
            className="animate-fade-in fixed inset-0 bg-black/45 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="animate-slide-left relative flex h-full w-[86%] max-w-sm flex-col bg-white text-ink shadow-2xl">
            <div className="flex items-center justify-between border-b border-hairline bg-pine px-5 py-4 text-white">
              <span className="font-display text-xl font-bold">
                {siteConfig.brand.mark}
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-pine-hover"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-6">
              <nav className="space-y-1">
                <Link
                  href="/collections/all"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between rounded-xl px-3 py-3 text-base font-semibold text-ink hover:bg-surface"
                >
                  <span>Shop All</span>
                  <ChevronRight className="h-4 w-4 text-ink-muted" />
                </Link>
                {siteConfig.mainNav.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center justify-between rounded-xl px-3 py-3 text-base font-medium hover:bg-surface",
                      "highlight" in item && item.highlight
                        ? "font-semibold text-sale"
                        : "text-ink"
                    )}
                  >
                    <span>{item.label}</span>
                    <ChevronRight className="h-4 w-4 text-ink-muted" />
                  </Link>
                ))}
              </nav>

              <div className="mt-6 border-t border-hairline pt-6 space-y-2">
                <Link
                  href="/account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-lg px-3 py-2 text-sm font-semibold text-pine hover:bg-surface"
                >
                  {customer ? `Account (${customer.first_name || customer.email})` : "Sign In / Register"}
                </Link>
                {siteConfig.utilityLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm font-medium text-ink-secondary hover:bg-surface hover:text-ink"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="border-t border-hairline bg-surface p-5">
              <label
                htmlFor="mobile-currency"
                className="block text-xs font-semibold text-ink-muted uppercase"
              >
                Currency
              </label>
              <select
                id="mobile-currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="mt-2 w-full rounded-xl border border-hairline bg-white px-3 py-2.5 text-sm font-medium text-ink"
              >
                {siteConfig.currencies.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
