"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useStore } from "@/context/store-context";

export function PromoBanner() {
  const { applyPromoCode, showToast } = useStore();
  const [copied, setCopied] = useState(false);

  const handleCopyAndApply = async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.promo.code);
    } catch {
      // Ignore clipboard failures in non-HTTPS contexts
    }
    await applyPromoCode(siteConfig.promo.code);
    setCopied(true);
    showToast(`Copied & applied ${siteConfig.promo.code} to your bag`);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <section className="container-store py-6">
      <div className="flex flex-col items-start justify-between gap-5 rounded-2xl bg-sand-gold px-6 py-6 sm:px-9 sm:py-7 lg:flex-row lg:items-center">
        <div className="flex flex-col gap-1 lg:flex-row lg:items-center lg:gap-8">
          <span className="text-[11px] font-bold tracking-[0.14em] text-pine uppercase">
            {siteConfig.promo.eyebrow}
          </span>
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
              {siteConfig.promo.title}
            </h2>
            <p className="mt-0.5 text-sm text-ink/75">
              {siteConfig.promo.subtitle}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void handleCopyAndApply()}
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-pine"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-sand-gold" />
              <span>Code {siteConfig.promo.code} Ready</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              <span>Use Code: {siteConfig.promo.code}</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
}
