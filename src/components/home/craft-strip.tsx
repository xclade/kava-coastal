import React from "react";
import { Leaf, Package, RefreshCw } from "lucide-react";

const PILLARS = [
  {
    icon: Leaf,
    title: "Organic & Recycled Fibers",
    description:
      "88% of our seasonal lineup uses GOTS-certified organic cotton, RWS extra-fine merino, or recycled matte ripstop.",
  },
  {
    icon: RefreshCw,
    title: "Lifetime Stitch Repair",
    description:
      "Bring or mail any torn seam, lost corozo button, or worn hem back to our studio and we repair it free of charge.",
  },
  {
    icon: Package,
    title: "Plastic-Free Packaging",
    description:
      "Every online order ships in FSC-certified recycled craft mailers and home-compostable garment bags.",
  },
];

export function CraftStrip() {
  return (
    <section className="my-10 bg-cedar text-white">
      <div className="container-store grid grid-cols-1 items-center gap-10 py-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="text-[11px] font-bold tracking-[0.14em] text-sand-gold uppercase">
            RESPONSIBLE CRAFT
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold leading-tight tracking-tight text-white">
            Quality, Durability &amp; Honest Materials
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 lg:col-span-8">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.title} className="flex flex-col">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-sand-gold">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-white">
                  {pillar.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-white/75">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
