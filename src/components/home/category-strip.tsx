import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { CategoryTile } from "@/lib/xclade/types";

export function CategoryStrip({ categories }: { categories: CategoryTile[] }) {
  return (
    <section aria-label="Shop by category" className="container-store py-4">
      <div className="no-scrollbar flex gap-3.5 overflow-x-auto pb-1 lg:grid lg:grid-cols-7 lg:overflow-visible">
        {categories.map((cat) => (
          <Link
            key={cat.slug}
            href={cat.href}
            className="group flex w-40 shrink-0 flex-col overflow-hidden rounded-2xl border border-hairline bg-white transition-colors duration-150 hover:border-ink/30 lg:w-auto"
          >
            <div className="relative aspect-[4/4] w-full overflow-hidden bg-surface">
              <Image
                src={cat.image}
                alt={cat.title}
                fill
                sizes="(max-width: 1024px) 160px, 14vw"
                className="object-cover"
              />
            </div>
            <div className="flex items-center justify-between px-3.5 py-3">
              <span className="text-sm font-semibold text-ink">{cat.title}</span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-surface text-ink transition-colors duration-150 group-hover:bg-pine group-hover:text-white">
                <ChevronRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
