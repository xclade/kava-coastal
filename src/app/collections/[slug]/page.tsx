import React from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CollectionExplorer } from "@/components/collection/collection-explorer";
import { xclade } from "@/lib/xclade";

interface CollectionPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: CollectionPageProps) {
  const { slug } = await params;
  const col = await xclade.getCollectionBySlug(slug);
  if (!col) return { title: "Collection Not Found" };
  return { title: col.title, description: col.description };
}

export default async function CollectionPage({ params }: CollectionPageProps) {
  const { slug } = await params;
  const [collection, products] = await Promise.all([
    xclade.getCollectionBySlug(slug),
    xclade.getProducts({ collection: slug }),
  ]);

  if (!collection) notFound();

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
        <span className="text-ink">{collection.title}</span>
      </nav>

      <header className="mx-auto max-w-2xl py-8 text-center">
        <p className="text-[11px] font-bold tracking-[0.14em] text-pine uppercase">
          {collection.eyebrow}
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl">
          {collection.title}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-secondary sm:text-base">
          {collection.description}
        </p>
      </header>

      {collection.featuredSubcollections &&
      collection.featuredSubcollections.length > 0 ? (
        <div className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {collection.featuredSubcollections.map((sub) => (
            <Link
              key={sub.slug}
              href={`/collections/${sub.slug}`}
              className="group relative flex h-44 flex-col justify-end overflow-hidden rounded-2xl bg-pine p-5 sm:h-52"
            >
              <Image
                src={sub.image}
                alt={sub.title}
                fill
                sizes="(max-width: 640px) 100vw, 33vw"
                className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"
                aria-hidden="true"
              />
              <div className="relative z-10 flex items-end justify-between">
                <h2 className="font-display text-xl font-bold text-white">
                  {sub.title}
                </h2>
                <span className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-ink transition-colors group-hover:bg-sand-gold">
                  Shop
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : null}

      <CollectionExplorer
        initialProducts={products}
        collectionTitle={collection.title}
      />
    </div>
  );
}
