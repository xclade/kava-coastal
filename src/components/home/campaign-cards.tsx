import React from "react";
import Image from "next/image";
import Link from "next/link";
import type { EditorialCampaignCard } from "@/lib/xclade/types";

export function CampaignCards({
  campaigns,
}: {
  campaigns: EditorialCampaignCard[];
}) {
  return (
    <section className="container-store py-12">
      <div className="mb-7 flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold tracking-[0.12em] text-ink-muted uppercase">
            SHOP BY CHAPTER
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Built for Coast &amp; Everyday Utility
          </h2>
        </div>
        <Link
          href="/collections/all"
          className="text-sm font-semibold text-pine hover:underline"
        >
          Explore all collections →
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {campaigns.map((camp) => (
          <Link
            key={camp.id}
            href={camp.href}
            className="group flex flex-col overflow-hidden rounded-2xl border border-hairline bg-white p-3 transition-colors duration-150 hover:border-ink/30"
          >
            <div className="grid grid-cols-12 gap-2">
              <div className="relative col-span-8 aspect-[4/5] overflow-hidden rounded-xl bg-surface">
                <Image
                  src={camp.image}
                  alt={camp.title}
                  fill
                  sizes="(max-width: 640px) 60vw, 18vw"
                  className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <div className="col-span-4 flex flex-col gap-2">
                <div className="relative flex-1 overflow-hidden rounded-xl bg-surface">
                  <Image
                    src={camp.insetImage}
                    alt={`${camp.title} studio preview`}
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-col items-center justify-center rounded-xl bg-surface px-2 py-3 text-center">
                  <span className="font-display text-lg font-bold tabular-nums text-ink">
                    {camp.itemCount}+
                  </span>
                  <span className="text-[10px] font-semibold tracking-wider text-ink-muted uppercase">
                    Styles
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-3.5 flex items-center justify-between px-1 pb-1">
              <div>
                <p className="text-[10px] font-bold tracking-[0.1em] text-ink-muted uppercase">
                  {camp.eyebrow}
                </p>
                <h3 className="mt-0.5 font-display text-lg font-bold text-ink">
                  {camp.title}
                </h3>
              </div>
              <span className="rounded-full bg-ink px-4 py-1.5 text-xs font-semibold text-white transition-colors duration-150 group-hover:bg-pine">
                Shop
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
