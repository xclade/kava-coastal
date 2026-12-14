import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, ChevronDown, Code2 } from "lucide-react";
import { CraftStrip } from "@/components/home/craft-strip";
import { siteConfig } from "@/config/site";

export const metadata = {
  title: "Our Craft & FAQ",
  description:
    "Materials, sizing philosophy, lifetime stitch repair, shipping policies, and open-source Xclade GraphQL architecture.",
};

const FAQ_ITEMS = [
  {
    q: "How does shipping & free express delivery work?",
    a: `Orders over $${siteConfig.shipping.freeThreshold} qualify automatically for complimentary express shipping (2–3 business days). Orders under $${siteConfig.shipping.freeThreshold} ship flat-rate standard ($${siteConfig.shipping.standardRate.toFixed(2)}) or express ($${siteConfig.shipping.expressRate.toFixed(2)}). Every parcel ships plastic-free from our California fulfillment studio.`,
  },
  {
    q: "What is your 30-day return & exchange policy?",
    a: "Unworn garments with original tags can be returned or exchanged for a different size or colorway within 30 days of delivery at no cost. Prepaid return labels are generated instantly from your order confirmation.",
  },
  {
    q: "How do KOVA® outerwear and knits fit?",
    a: "Our jackets and overshirts are cut with relaxed shoulders designed to layer cleanly over heavyweight fleece or fisherman knits. Take your usual size for a relaxed coastal fit, or size down one size for a closer silhouette. Full chest, shoulder, and garment length measurements are listed in the Size Guide on every product page.",
  },
  {
    q: "How does the Lifetime Stitch Repair program work?",
    a: "If a seam splits, a corozo button breaks, or a corduroy cuff frays years from now, drop the garment off at any of our six flagship studios or email our repair desk for a complimentary mail-in label. We mend it in-house free of charge.",
  },
  {
    q: "How do developers connect this template to their own Xclade store?",
    a: "Copy `.env.example` to `.env.local` and set `XCLADE_STORE_URL=https://your-store.myxclade.com`. The Next.js App Router storefront automatically switches from zero-setup Demo Mode to live Xclade Storefront GraphQL queries and mutations—including catalog, real variant pricing, cart, promotions, shipping options, tax calculation, checkout, customer authentication, and product reviews.",
  },
];

const MATERIAL_SPECS = [
  {
    fabric: "14oz 8-Wale Organic Corduroy",
    origin: "Family mill · Braga, Portugal",
    standard: "GOTS Certified · 100% Organic Cotton",
  },
  {
    fabric: "7-Gauge Extra-Fine Merino Wool",
    origin: "Spinning house · Biella, Italy",
    standard: "RWS Certified · Mulesing-Free",
  },
  {
    fabric: "Recycled Matte Ripstop Shell",
    origin: "Technical weave · Ishikawa, Japan",
    standard: "GRS Certified · PFC-Free DWR Finish",
  },
  {
    fabric: "320gsm Loopback French Terry",
    origin: "Circular knit · Los Angeles, USA",
    standard: "Ring-Spun Organic · Pre-Washed",
  },
];

export default function AboutPage() {
  return (
    <div>
      <div className="container-store py-8">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs font-medium text-ink-muted"
        >
          <Link href="/" className="hover:text-ink">
            Home
          </Link>
          <span>/</span>
          <span className="text-ink">Our Craft &amp; FAQ</span>
        </nav>

        {/* Story Split */}
        <section className="mt-8 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-[11px] font-bold tracking-[0.14em] text-pine uppercase">
              FOUNDED ON THE CENTRAL COAST
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-5xl">
              Utility garments built for foggy mornings and decades of wear.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-ink-secondary">
              {siteConfig.brand.mark} started with a simple pattern table in
              Carmel-by-the-Sea: fewer silhouettes, heavier natural fibers, and
              hardware that ages gracefully instead of wearing out after a
              single season.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
              We produce in small numbered runs with partner mills in Portugal,
              Italy, Japan, and California—avoiding seasonal overproduction and
              backing every piece with complimentary lifetime stitch repairs.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/collections/all"
                className="inline-flex items-center gap-2 rounded-full bg-pine px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-pine-hover"
              >
                <span>Shop the Archive</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/stores"
                className="inline-flex items-center gap-2 rounded-full border border-hairline bg-white px-6 py-3 text-sm font-semibold text-ink transition-colors hover:border-ink"
              >
                <span>Visit a Flagship</span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:col-span-6">
            <div className="relative aspect-[3/4] overflow-hidden rounded-3xl bg-surface">
              <Image
                src="/images/editorial/hero-main.jpg"
                alt="Coastal outerwear worn outdoors"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
            <div className="relative mt-8 aspect-[3/4] overflow-hidden rounded-3xl bg-surface">
              <Image
                src="/images/editorial/campaign-knits.jpg"
                alt="Heavyweight merino knitwear craftsmanship"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
          </div>
        </section>
      </div>

      <div id="craft">
        <CraftStrip />
      </div>

      {/* Mill & Fabric Provenance */}
      <section className="container-store py-12">
        <div className="max-w-2xl">
          <p className="text-[11px] font-bold tracking-[0.14em] text-pine uppercase">
            MILL PROVENANCE
          </p>
          <h2 className="mt-1.5 font-display text-2xl font-bold text-ink sm:text-3xl">
            Every fabric is traceable to its mill
          </h2>
        </div>

        <div className="mt-7 overflow-hidden rounded-2xl border border-hairline bg-white">
          <div className="divide-y divide-hairline">
            {MATERIAL_SPECS.map((item) => (
              <div
                key={item.fabric}
                className="grid grid-cols-1 gap-2 px-6 py-4 sm:grid-cols-12 sm:items-center"
              >
                <p className="font-display text-sm font-bold text-ink sm:col-span-4">
                  {item.fabric}
                </p>
                <p className="text-sm text-ink-secondary sm:col-span-4">
                  {item.origin}
                </p>
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-pine sm:col-span-4 sm:justify-end">
                  <Check className="h-3.5 w-3.5" />
                  <span>{item.standard}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section id="faq" className="container-store py-12">
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <p className="text-[11px] font-bold tracking-[0.14em] text-pine uppercase">
              HELP &amp; SIZING
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-ink sm:text-3xl">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="mt-8 divide-y divide-hairline rounded-3xl border border-hairline bg-white">
            {FAQ_ITEMS.map((item, idx) => (
              <details
                key={item.q}
                open={idx === 0}
                className="group px-6 py-5"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-bold text-ink">
                  <span>{item.q}</span>
                  <ChevronDown className="h-4 w-4 shrink-0 text-ink-muted transition-transform duration-150 group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Open-Source Xclade Developer Note */}
      <section className="container-store pb-16">
        <div className="rounded-3xl border border-pine/15 bg-surface p-7 sm:p-10">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-pine/10 px-3 py-1 text-xs font-bold text-pine">
                <Code2 className="h-3.5 w-3.5" />
                <span>OPEN-SOURCE XCLADE STARTER</span>
              </div>
              <h2 className="mt-3 font-display text-2xl font-bold text-ink">
                Built to fork, rebrand, and deploy on{" "}
                <a
                  href="https://xclade.com"
                  target="_blank"
                  rel="noopener"
                  className="text-pine underline decoration-pine/30 underline-offset-4 hover:decoration-pine"
                >
                  xclade.com
                </a>
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                Edit <code className="rounded bg-white px-1.5 py-0.5 font-mono text-xs text-ink">src/config/site.ts</code> and{" "}
                <code className="rounded bg-white px-1.5 py-0.5 font-mono text-xs text-ink">src/app/globals.css</code> to rebrand in minutes, then point{" "}
                <code className="rounded bg-white px-1.5 py-0.5 font-mono text-xs text-ink">XCLADE_STORE_URL</code> at your{" "}
                <a
                  href="https://docs.xclade.com/docs/starter-template"
                  target="_blank"
                  rel="noopener"
                  className="font-semibold text-pine underline underline-offset-4"
                >
                  xclade Storefront GraphQL
                </a>{" "}
                gateway to go live.
              </p>
            </div>
            <Link
              href="/collections/all"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-pine"
            >
              <span>Browse Live Catalog</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
