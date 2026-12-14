import React from "react";
import { CampaignCards } from "@/components/home/campaign-cards";
import { CategoryStrip } from "@/components/home/category-strip";
import { CommunityAndNewsletter } from "@/components/home/community-and-newsletter";
import { CraftStrip } from "@/components/home/craft-strip";
import { CustomerStories } from "@/components/home/customer-stories";
import { HeroBento } from "@/components/home/hero-bento";
import { PromoBanner } from "@/components/home/promo-banner";
import { SeasonalEditSplit } from "@/components/home/seasonal-edit-split";
import { ShopTheLook } from "@/components/home/shop-the-look";
import { TabbedProductGrid } from "@/components/home/tabbed-product-grid";
import { xclade } from "@/lib/xclade";

export default async function HomePage() {
  const [homepage, products] = await Promise.all([
    xclade.getHomepageData(),
    xclade.getProducts({ sort: "featured" }),
  ]);

  return (
    <>
      <HeroBento cards={homepage.heroBento} />
      <CategoryStrip categories={homepage.categoryStrip} />
      <PromoBanner />
      <TabbedProductGrid products={products} />
      <CampaignCards campaigns={homepage.campaigns} />
      <CraftStrip />
      <SeasonalEditSplit data={homepage.seasonalEdit} products={products} />
      <ShopTheLook lookbook={homepage.lookbook} products={products} />
      <CustomerStories stories={homepage.customerStories} products={products} />
      <CommunityAndNewsletter
        popularSearches={homepage.popularSearches}
        communityPosts={homepage.communityPosts}
      />
    </>
  );
}
