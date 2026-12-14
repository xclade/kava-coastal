import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CraftStrip } from "@/components/home/craft-strip";
import { ProductCard } from "@/components/product/product-card";
import { ProductDetailView } from "@/components/product/product-detail-view";
import { ProductReviews } from "@/components/product/product-reviews";
import { xclade } from "@/lib/xclade";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await xclade.getProductBySlug(slug);
  if (!product) return { title: "Product Not Found" };
  return { title: product.title, description: product.shortDescription };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await xclade.getProductBySlug(slug);
  if (!product) notFound();

  const related = await xclade.getRelatedProducts(product, 5);

  return (
    <div>
      <div className="container-store py-8">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-2 text-xs font-medium text-ink-muted"
        >
          <Link href="/" className="hover:text-ink">
            Home
          </Link>
          <span>/</span>
          <Link
            href={`/collections/${product.categorySlug}`}
            className="hover:text-ink"
          >
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-ink">{product.title}</span>
        </nav>

        <ProductDetailView product={product} />

        <ProductReviews
          productId={product.id}
          initialReviews={product.reviews}
          initialRating={product.rating}
          initialCount={product.reviewCount}
        />
      </div>

      <CraftStrip />

      <section className="container-store py-12 pb-16">
        <div className="mb-7 flex items-end justify-between">
          <div>
            <p className="text-[11px] font-bold tracking-[0.12em] text-ink-muted uppercase">
              PAIR WELL WITH
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl">
              You May Also Like
            </h2>
          </div>
          <Link
            href="/collections/all"
            className="text-sm font-semibold text-pine hover:underline"
          >
            Shop all →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-5">
          {related.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>
    </div>
  );
}
