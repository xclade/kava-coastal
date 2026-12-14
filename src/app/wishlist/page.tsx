import React from "react";
import { WishlistView } from "@/components/wishlist/wishlist-view";
import { xclade } from "@/lib/xclade";

export const metadata = {
  title: "Saved Items",
  description: "Review your bookmarked garments and move them straight to your bag.",
};

export default async function WishlistPage() {
  const products = await xclade.getProducts({ sort: "best-selling" });
  return <WishlistView products={products} />;
}
