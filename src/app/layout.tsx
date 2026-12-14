import type { Metadata } from "next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/plus-jakarta-sans";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { siteConfig } from "@/config/site";
import { StoreProvider } from "@/context/store-context";
import { xclade } from "@/lib/xclade";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.brand.name} — Next.js Storefront Starter for xclade.com`,
    template: `%s | ${siteConfig.brand.name}`,
  },
  description: siteConfig.brand.description,
  authors: [{ name: "xclade", url: "https://xclade.com" }],
  keywords: [
    "xclade",
    "xclade.com",
    "Next.js storefront",
    "headless ecommerce",
    "GraphQL storefront template",
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [mode, defaultRegion, products, collections] = await Promise.all([
    xclade.getStorefrontMode(),
    xclade.getDefaultRegion(),
    xclade.getProducts({ sort: "best-selling" }),
    xclade.getCollections(),
  ]);

  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-canvas text-ink antialiased">
        <StoreProvider mode={mode} defaultRegionId={defaultRegion?.id ?? null}>
          <Header products={products} collections={collections} />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer upsellProducts={products} />
        </StoreProvider>
      </body>
    </html>
  );
}
