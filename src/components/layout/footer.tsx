"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { siteConfig, type CurrencyCode } from "@/config/site";
import { useStore } from "@/context/store-context";

export function Footer() {
  const { currency, setCurrency, mode } = useStore();

  return (
    <footer className="border-t border-hairline bg-white text-ink">
      <div className="border-b border-hairline">
        <div className="container-store grid grid-cols-1 gap-6 py-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-start gap-3.5">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-pine" />
            <div>
              <p className="text-sm font-semibold text-ink">Studio Care</p>
              <p className="mt-0.5 text-xs text-ink-secondary">
                {siteConfig.brand.hours}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <Phone className="mt-0.5 h-5 w-5 shrink-0 text-pine" />
            <div>
              <p className="text-sm font-semibold text-ink">Call Us</p>
              <p className="mt-0.5 text-xs text-ink-secondary">
                {siteConfig.brand.phone}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <Mail className="mt-0.5 h-5 w-5 shrink-0 text-pine" />
            <div>
              <p className="text-sm font-semibold text-ink">Email Studio</p>
              <a
                href={`mailto:${siteConfig.brand.email}`}
                className="mt-0.5 block text-xs text-ink-secondary underline decoration-hairline underline-offset-4 hover:text-pine"
              >
                {siteConfig.brand.email}
              </a>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-pine" />
            <div>
              <p className="text-sm font-semibold text-ink">Carmel Flagship</p>
              <p className="mt-0.5 text-xs text-ink-secondary">
                {siteConfig.brand.address}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container-store grid grid-cols-1 gap-12 py-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="flex flex-col gap-5 rounded-2xl bg-surface p-5 sm:flex-row sm:items-center">
            <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl bg-stone sm:w-44">
              <Image
                src={siteConfig.footer.storePromo.image}
                alt="KOVA coastal flagship interior"
                fill
                sizes="(max-width: 640px) 100vw, 176px"
                className="object-cover"
              />
            </div>
            <div>
              <h3 className="font-display text-xl font-bold leading-snug text-ink">
                {siteConfig.footer.storePromo.headline}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                {siteConfig.footer.storePromo.subcopy}
              </p>
              <Link
                href={siteConfig.footer.storePromo.ctaHref}
                className="mt-4 inline-flex items-center justify-center rounded-full bg-ink px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-pine"
              >
                {siteConfig.footer.storePromo.ctaLabel}
              </Link>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7 lg:pl-8">
          {siteConfig.footer.columns.map((col) => (
            <div key={col.title}>
              <h4 className="text-xs font-bold tracking-[0.08em] text-ink uppercase">
                {col.title}
              </h4>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-ink-secondary transition-colors hover:text-pine"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-hairline">
        <div className="container-store flex flex-col items-start justify-between gap-4 py-6 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-4">
            <label htmlFor="footer-currency" className="sr-only">
              Currency
            </label>
            <select
              id="footer-currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="rounded-full border border-hairline bg-surface px-3.5 py-1.5 text-xs font-semibold text-ink outline-none hover:border-ink/40"
            >
              {siteConfig.currencies.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-muted">
              {["Visa", "Mastercard", "Amex", "Apple Pay"].map((method) => (
                <span
                  key={method}
                  className="rounded border border-hairline bg-white px-2 py-0.5 text-ink-secondary"
                >
                  {method}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-muted">
            <span>
              © {new Date().getFullYear()} {siteConfig.brand.name} · Powered by{" "}
              <a
                href="https://xclade.com"
                target="_blank"
                rel="noopener"
                className="font-medium text-ink-secondary underline decoration-hairline underline-offset-4 transition-colors hover:text-pine"
              >
                xclade.com
              </a>{" "}
              GraphQL ({mode === "live" ? "Live Store" : "Demo Mode"})
            </span>
            <Link href="/about" className="hover:text-ink">
              Accessibility
            </Link>
            <Link href="/about#faq" className="hover:text-ink">
              Privacy &amp; Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
