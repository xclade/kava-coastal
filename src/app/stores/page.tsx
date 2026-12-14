import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Clock, Mail, MapPin, Phone, Sparkles } from "lucide-react";
import { siteConfig } from "@/config/site";
import { xclade } from "@/lib/xclade";

export const metadata = {
  title: "Flagship Stores",
  description:
    "Visit one of our six coastal flagship studios for complimentary hemming, wax reproofing, and small-batch exclusives.",
};

export default async function StoresPage() {
  const stores = await xclade.getStores();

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
        <span className="text-ink">Flagship Stores</span>
      </nav>

      {/* Editorial Hero Banner */}
      <section className="relative mt-6 overflow-hidden rounded-3xl bg-pine text-white">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="flex flex-col justify-center p-8 sm:p-12 lg:col-span-6">
            <p className="text-[11px] font-bold tracking-[0.14em] text-sand-gold uppercase">
              COASTAL STUDIOS
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
              Visit our six flagship workshops
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/80 sm:text-base">
              Every {siteConfig.brand.mark} studio carries our full seasonal
              outerwear and knitwear archive alongside complimentary chain-stitch
              hemming, waxed canvas reproofing, and freshly pulled espresso.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4 text-xs font-medium text-white/85">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5">
                <Sparkles className="h-3.5 w-3.5 text-sand-gold" />
                Free in-store pickup in 2 hours
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5">
                Lifetime Stitch Repair desk
              </span>
            </div>
          </div>

          <div className="relative min-h-[280px] lg:col-span-6 lg:min-h-[420px]">
            <Image
              src="/images/editorial/coastal-store.jpg"
              alt="KOVA flagship coastal apparel store interior"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* Flagship Grid */}
      <section className="mt-12">
        <div className="mb-7 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-bold tracking-[0.12em] text-pine uppercase">
              WEST &amp; EAST COAST
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl">
              All Flagship Locations ({stores.length})
            </h2>
          </div>
          <p className="text-sm text-ink-secondary">
            Walk-ins welcome daily · No appointment needed for hemming
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {stores.map((store) => (
            <article
              key={store.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-hairline bg-white transition-colors hover:border-pine/40"
            >
              <div className="relative aspect-[16/10] bg-surface">
                <Image
                  src={store.image}
                  alt={`${store.city} flagship studio`}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover"
                />
                <span className="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold tracking-[0.06em] text-ink uppercase">
                  {store.state}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <p className="text-[11px] font-bold tracking-[0.1em] text-pine uppercase">
                  {store.neighborhood}
                </p>
                <h3 className="mt-1 font-display text-xl font-bold text-ink">
                  {store.city}
                </h3>

                <dl className="mt-4 space-y-2.5 text-sm text-ink-secondary">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" />
                    <dd>{store.address}</dd>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" />
                    <dd>{store.hours}</dd>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" />
                    <dd>{store.phone}</dd>
                  </div>
                </dl>

                <div className="mt-5 flex flex-wrap gap-1.5 border-t border-hairline pt-4">
                  {store.services.map((service) => (
                    <span
                      key={service}
                      className="rounded-full bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink-secondary"
                    >
                      {service}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Studio Concierge Contact Card */}
      <section className="mt-14 rounded-3xl bg-stone p-8 sm:p-10">
        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
          <div className="md:col-span-7">
            <p className="text-[11px] font-bold tracking-[0.12em] text-pine uppercase">
              STUDIO CONCIERGE
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-ink">
              Need sizing advice or a mail-in repair label?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              Our Carmel studio team answers every message directly—no automated
              chatbots. Reach out {siteConfig.brand.hours}.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row md:col-span-5 md:justify-end">
            <a
              href={`mailto:${siteConfig.brand.email}`}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-pine px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-pine-hover"
            >
              <Mail className="h-4 w-4" />
              <span>{siteConfig.brand.email}</span>
            </a>
            <Link
              href="/about#faq"
              className="inline-flex items-center justify-center rounded-full border border-ink/20 bg-white px-5 py-3 text-sm font-semibold text-ink transition-colors hover:border-ink"
            >
              Read FAQ
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
