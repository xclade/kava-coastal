"use client";

import React, { useState } from "react";
import { BadgeCheck, PenLine, Star, X } from "lucide-react";
import { useStore } from "@/context/store-context";
import { browserGraphQL } from "@/lib/xclade/client";
import { CREATE_REVIEW_MUTATION } from "@/lib/xclade/mutations";
import type { ProductReview, XcladeReview } from "@/lib/xclade/types";
import { cn } from "@/lib/utils";

export function ProductReviews({
  productId,
  initialReviews,
  initialRating,
  initialCount,
}: {
  productId: string;
  initialReviews: ProductReview[];
  initialRating: number;
  initialCount: number;
}) {
  const { mode, customer, customerToken, showToast } = useStore();
  const [reviews, setReviews] = useState<ProductReview[]>(initialReviews);
  const [reviewCount, setReviewCount] = useState(initialCount);
  const [formOpen, setFormOpen] = useState(false);

  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [reviewerName, setReviewerName] = useState(
    [customer?.first_name, customer?.last_name].filter(Boolean).join(" ")
  );
  const [location, setLocation] = useState("");
  const [fit, setFit] = useState<"Runs Small" | "True to Size" | "Runs Large">(
    "True to Size"
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const averageRating =
    reviews.length > 0 && reviewCount === reviews.length
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : initialRating;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!body.trim()) {
      setError("Please share a brief note about fit, fabric, or wear.");
      return;
    }

    const nameParts = reviewerName.trim().split(/\s+/).filter(Boolean);
    const firstName = nameParts[0] || customer?.first_name || "Customer";
    const lastName = nameParts.slice(1).join(" ") || customer?.last_name || "";

    setSubmitting(true);
    try {
      if (mode === "live") {
        const res = await browserGraphQL<{ createReview?: XcladeReview }>(
          CREATE_REVIEW_MUTATION,
          {
            input: {
              product_id: productId,
              rating,
              title: title.trim() || undefined,
              content: body.trim(),
              first_name: firstName,
              last_name: lastName || undefined,
              location: location.trim() || undefined,
            },
          },
          customerToken
        );

        if (!res.ok || !res.data?.createReview) {
          setError(res.error || "Unable to submit review right now.");
          return;
        }

        const created = res.data.createReview;
        const mapped: ProductReview = {
          id: created.id,
          author:
            [created.first_name, created.last_name].filter(Boolean).join(" ") ||
            "Verified Customer",
          location: created.location || "Verified Buyer",
          rating: created.rating,
          title: created.title || "Customer Review",
          body: created.content,
          fit,
          date: "Just now",
          verified: Boolean(created.verified_purchase),
        };
        setReviews((prev) => [mapped, ...prev]);
        setReviewCount((c) => c + 1);
      } else {
        const demoReview: ProductReview = {
          id: `rev_${Date.now()}`,
          author: reviewerName.trim() || "Alex R.",
          location: location.trim() || "Santa Barbara, CA",
          rating,
          title: title.trim() || "Great everyday layer",
          body: body.trim(),
          fit,
          date: "Just now",
          verified: true,
        };
        setReviews((prev) => [demoReview, ...prev]);
        setReviewCount((c) => c + 1);
      }

      setTitle("");
      setBody("");
      setFormOpen(false);
      showToast("Thank you! Your review has been posted.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mt-16 border-t border-hairline pt-12">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold tracking-[0.12em] text-pine uppercase">
            VERIFIED FEEDBACK
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-ink">
            Customer Reviews ({reviewCount})
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-pine text-pine" />
              ))}
            </div>
            <span className="text-sm font-bold tabular-nums text-ink">
              {averageRating.toFixed(1)} out of 5
            </span>
          </div>

          <button
            type="button"
            onClick={() => setFormOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-full border border-hairline bg-white px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-pine hover:text-pine"
          >
            {formOpen ? (
              <>
                <X className="h-3.5 w-3.5" />
                <span>Cancel</span>
              </>
            ) : (
              <>
                <PenLine className="h-3.5 w-3.5" />
                <span>Write a Review</span>
              </>
            )}
          </button>
        </div>
      </div>

      {formOpen ? (
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="mb-8 rounded-2xl border border-hairline bg-surface/60 p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h3 className="font-display text-base font-bold text-ink">
              Share your experience
            </h3>
            <span className="text-xs text-ink-muted">
              {mode === "live"
                ? "Submitted via Xclade GraphQL `createReview`"
                : "Demo Mode · saved locally for this session"}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-ink">
                Rating
              </label>
              <div className="mt-1.5 flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={`Rate ${star} out of 5`}
                    className="p-1"
                  >
                    <Star
                      className={cn(
                        "h-5 w-5 transition-colors",
                        star <= rating
                          ? "fill-pine text-pine"
                          : "text-ink-muted/40 hover:text-pine"
                      )}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="review-fit"
                className="block text-xs font-semibold text-ink"
              >
                Fit Feedback
              </label>
              <select
                id="review-fit"
                value={fit}
                onChange={(e) =>
                  setFit(
                    e.target.value as
                      | "Runs Small"
                      | "True to Size"
                      | "Runs Large"
                  )
                }
                className="mt-1.5 w-full rounded-xl border border-hairline bg-white px-3.5 py-2 text-sm text-ink outline-none focus:border-pine"
              >
                <option value="Runs Small">Runs Small</option>
                <option value="True to Size">True to Size</option>
                <option value="Runs Large">Runs Large</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="review-name"
                className="block text-xs font-semibold text-ink"
              >
                Your Name
              </label>
              <input
                id="review-name"
                type="text"
                value={reviewerName}
                onChange={(e) => setReviewerName(e.target.value)}
                placeholder="Maya Lin"
                className="mt-1.5 w-full rounded-xl border border-hairline bg-white px-3.5 py-2 text-sm text-ink outline-none focus:border-pine"
              />
            </div>

            <div>
              <label
                htmlFor="review-location"
                className="block text-xs font-semibold text-ink"
              >
                City (optional)
              </label>
              <input
                id="review-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Portland, OR"
                className="mt-1.5 w-full rounded-xl border border-hairline bg-white px-3.5 py-2 text-sm text-ink outline-none focus:border-pine"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="review-title"
                className="block text-xs font-semibold text-ink"
              >
                Headline
              </label>
              <input
                id="review-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Heavyweight fabric, wears well right out of the box"
                className="mt-1.5 w-full rounded-xl border border-hairline bg-white px-3.5 py-2 text-sm text-ink outline-none focus:border-pine"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="review-body"
                className="block text-xs font-semibold text-ink"
              >
                Review
              </label>
              <textarea
                id="review-body"
                rows={3}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Tell other shoppers about sizing, warmth, or construction..."
                className="mt-1.5 w-full rounded-xl border border-hairline bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-pine"
              />
            </div>
          </div>

          {error ? (
            <p className="mt-3 text-xs font-medium text-sale">{error}</p>
          ) : null}

          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-pine px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-pine-hover disabled:opacity-60"
            >
              {submitting ? "Submitting..." : "Publish Review"}
            </button>
          </div>
        </form>
      ) : null}

      {reviews.length === 0 ? (
        <div className="rounded-2xl border border-hairline bg-surface/40 px-6 py-10 text-center">
          <p className="text-sm text-ink-secondary">
            No customer reviews yet. Be the first to share your thoughts on fit
            and fabric.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {reviews.map((rev) => (
            <article
              key={rev.id}
              className="rounded-2xl border border-hairline bg-surface/50 p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-3.5 w-3.5 fill-pine text-pine"
                    />
                  ))}
                </div>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-ink-secondary">
                  Fit: {rev.fit}
                </span>
              </div>
              <h3 className="mt-3 font-display text-base font-bold text-ink">
                {rev.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                {rev.body}
              </p>
              <div className="mt-4 flex items-center gap-1.5 text-xs text-ink-muted">
                <span className="font-semibold text-ink">{rev.author}</span>
                <span>· {rev.location}</span>
                <span>· {rev.date}</span>
                {rev.verified ? (
                  <BadgeCheck className="ml-auto h-4 w-4 text-success" />
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
