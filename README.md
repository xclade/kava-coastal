# KOVA Coastal — Next.js Storefront Starter for [xclade.com](https://xclade.com)

A free, open-source, production-grade **Next.js App Router** e-commerce storefront template built natively on the **[xclade.com](https://xclade.com) Storefront GraphQL API** ([docs.xclade.com](https://docs.xclade.com)) — with zero-setup **Demo Mode** out of the box.

> **Powered by [xclade.com](https://xclade.com)** · [Developer Docs](https://docs.xclade.com) · [Headless Starter Guide](https://docs.xclade.com/docs/starter-template) · [Storefront GraphQL Reference](https://docs.xclade.com/docs/graphql) · [Free Sandbox Store](https://cloud.xclade.com)

![KOVA Coastal Storefront Preview](docs/preview.webp)

Fork it, run `pnpm dev`, and preview the complete 13-garment storefront immediately. When you are ready to connect your live [xclade.com](https://xclade.com) store, add one environment variable (`XCLADE_STORE_URL`) and the entire storefront — catalog, pricing, variants, cart, promo codes, shipping, taxes, checkout, customer accounts, and product reviews — switches seamlessly to live GraphQL.

---

## Highlights

- **Native Xclade Storefront GraphQL SDK (`src/lib/xclade/`)** — zero external GraphQL client bloat, full TypeScript types, automatic region & currency pricing resolution, and a local Next.js BFF proxy (`POST /store-graphql`) so browser mutations avoid CORS and keep `XCLADE_PUBLISHABLE_KEY` server-only.
- **Zero-Setup Demo Mode** — leave `XCLADE_STORE_URL` blank to explore every page, filter drawer, mega-menu, live search, slide-over cart, promo codes (`COAST20`, `WELCOME15`, `LOOK10`), checkout flow, customer auth, wishlist, and review submission locally.
- **Calm, High-Conversion Design** — high merchandising density inspired by modern coastal/contemporary apparel stores, refined with fast `150–220ms` CSS-only micro-interactions (no scroll-hijacking, no continuous marquees, no intrusive popups, no Framer Motion bundle overhead).
- **Offline-Safe Self-Hosted Typography** — bundles `Bricolage Grotesque` and `Plus Jakarta Sans` variable fonts via `@fontsource-variable/*` for crisp rendering and reliable CI/Docker builds.
- **5-Minute Rebranding** — centralized brand copy, navigation, currencies, and promo config in [`src/config/site.ts`](src/config/site.ts) plus Tailwind CSS v4 design tokens in [`src/app/globals.css`](src/app/globals.css).

---

## Quick Start (30 Seconds)

Requires **Node.js 20+** and **pnpm** (or npm/yarn).

```bash
# 1. Clone the template
git clone https://github.com/xclade/kava-coastal.git
cd kava-coastal

# 2. Install dependencies
pnpm install

# 3. Start the development server (runs immediately in Demo Mode)
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production Build

```bash
pnpm typecheck
pnpm lint
pnpm build
pnpm start
```

---

## Connect Your Live Xclade Store

1. Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

2. Set your [xclade.com](https://xclade.com) store's unified GraphQL gateway URL (or verified custom storefront domain — **no** `/graphql` or `/api/v1` suffix):

```env
XCLADE_STORE_URL=https://api.xclade.com/stores/{shortId}
# Or use your custom domain connected in cloud.xclade.com:
# XCLADE_STORE_URL=https://shop.yourbrand.com

XCLADE_PUBLISHABLE_KEY=          # Optional — only needed for multi-channel scoping
XCLADE_LOCALE=en-US              # Optional — e.g. ar-SA for localized catalog copy
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

See [`docs/xclade-graphql.md`](docs/xclade-graphql.md) and the official [xclade Headless Starter Guide](https://docs.xclade.com/docs/starter-template) for full endpoint & header documentation.

3. Restart `pnpm dev` (or redeploy).

When `XCLADE_STORE_URL` is set and your store has published products, the storefront automatically switches from Demo Mode to **Live Mode**:

- **Server Components** query `POST ${XCLADE_STORE_URL}/graphql` directly with Next.js `revalidate` caching and cache tags (`xclade-regions`, `xclade-catalog`, `product-<handle>`).
- **Client Interactions** (Cart, Promo Codes, Checkout, Auth, Product Reviews) call `POST /store-graphql` — our local Next.js Route Handler at [`src/app/store-graphql/route.ts`](src/app/store-graphql/route.ts) — which forwards the GraphQL payload + customer `Authorization: Bearer <token>` header to `${XCLADE_STORE_URL}/graphql` while injecting server-only headers (`X-Xclade-Publishable-Key`, `X-Xclade-Locale`).

> **Note on Xclade Pricing Units:** Xclade Storefront GraphQL returns all monetary amounts (`calculated_amount`, `unit_price`, `subtotal`, `total`, etc.) in **major currency units** (e.g. `228` = `$228.00`). Never divide prices by `100`.

---

## Architecture & GraphQL Coverage

```text
Browser (React Client Components)
  │
  ├── Reads (SSR / RSC props from Next.js Server Components)
  │     └── src/lib/xclade/index.ts ──► POST ${XCLADE_STORE_URL}/graphql
  │                                     (or automatic fallback to src/lib/demo/catalog.ts)
  │
  └── Mutations (Cart, Promos, Checkout, Auth, Reviews)
        └── browserGraphQL() ──► POST /store-graphql (Next.js BFF Route Handler)
                                    └──► POST ${XCLADE_STORE_URL}/graphql
```

### Supported Xclade GraphQL Operations

| Domain | GraphQL Operations | Source File |
| :--- | :--- | :--- |
| **Regions & Pricing** | `regions` | [`src/lib/xclade/queries.ts`](src/lib/xclade/queries.ts) |
| **Catalog & Search** | `products`, `productByHandle`, `productCategories`, `collections` | [`src/lib/xclade/queries.ts`](src/lib/xclade/queries.ts) |
| **Reviews** | `reviews`, `createReview` | [`src/lib/xclade/queries.ts`](src/lib/xclade/queries.ts), [`src/lib/xclade/mutations.ts`](src/lib/xclade/mutations.ts) |
| **Cart & Promotions** | `cart`, `createCart`, `addCartLineItem`, `addCartLineItemsBulk`, `updateCartLineItem`, `removeCartLineItem`, `updateCart`, `addCartPromotions`, `removeCartPromotions` | [`src/lib/xclade/mutations.ts`](src/lib/xclade/mutations.ts) |
| **Checkout** | `shippingOptions`, `paymentProviders`, `addCartShippingMethod`, `calculateCartTaxes`, `createPaymentCollection`, `initializePaymentSession`, `completeCart` | [`src/lib/xclade/queries.ts`](src/lib/xclade/queries.ts), [`src/lib/xclade/mutations.ts`](src/lib/xclade/mutations.ts) |
| **Customer Accounts** | `login(actor_type: customer)`, `createCustomer` | [`src/lib/xclade/mutations.ts`](src/lib/xclade/mutations.ts) |

---

## Storefront Routes

| Route | Description |
| :--- | :--- |
| `/` | Editorial 4-tile Hero Bento, Category Strip, Seasonal Promo Banner, Tabbed 5-col Product Grid, Campaign Editorial Cards, Responsible Craft Strip, Interactive Seasonal Edit, Shop-the-Look Hotspot Bundle, Customer Stories, Community Lookbook, and Newsletter |
| `/collections/[slug]` | Collection & category listing with slide-out Filter Drawer (price range, category, color swatches, sizes, sale), sort selector, and Grid/List layout toggle |
| `/products/[slug]` | Vertical gallery rail, live color & size variant resolution, Size Guide modal, specs/materials accordions, verified reviews + live `createReview` form, and related garments |
| `/search` | Full-text and category-scoped catalog search (also accessible via `⌘K` / `Ctrl+K` predictive search in the header) |
| `/checkout` | Live Xclade GraphQL checkout (`updateCart` → `shippingOptions` → `addCartShippingMethod` → `calculateCartTaxes` → `createPaymentCollection` → `initializePaymentSession` → `completeCart`) with order confirmation |
| `/account` | Customer sign-in and registration backed by Xclade GraphQL (`login` / `createCustomer`) |
| `/wishlist` | Persistent saved items list with one-click **Add All to Bag** |
| `/stores` | Flagship store locator with hours, addresses, and in-store services |
| `/about` | Brand story, traceable mill provenance table, craft guarantees, and interactive FAQ |

---

## Project Structure

```text
├── public/
│   └── images/
│       ├── editorial/           # Hero, campaign, lookbook, and flagship imagery
│       └── products/            # Studio product photography on alabaster backdrop
├── src/
│   ├── app/
│   │   ├── globals.css          # Tailwind v4 design tokens & calm CSS keyframes
│   │   ├── layout.tsx           # Root shell (fonts, StoreProvider, Header, Footer, CartDrawer)
│   │   ├── page.tsx             # Homepage composition
│   │   ├── store-graphql/       # BFF Route Handler forwarding browser GraphQL calls
│   │   ├── collections/[slug]/  # Dynamic collection & category pages
│   │   ├── products/[slug]/     # Product detail pages
│   │   ├── search/              # Catalog search page
│   │   ├── checkout/            # Multi-step GraphQL checkout
│   │   ├── account/             # Customer sign-in & registration
│   │   ├── wishlist/            # Saved items page
│   │   ├── stores/              # Flagship locations
│   │   ├── about/               # Craft, provenance & FAQ
│   │   └── not-found.tsx        # Branded 404 page
│   ├── components/
│   │   ├── layout/              # Header (mega-menu + ⌘K search), CartDrawer, Footer
│   │   ├── home/                # Modular homepage sections
│   │   ├── product/             # ProductCard, ProductDetailView, ProductReviews
│   │   ├── collection/          # CollectionExplorer + Filter Drawer
│   │   └── wishlist/            # WishlistView
│   ├── config/
│   │   └── site.ts              # Brand name, links, shipping thresholds, promo & currencies
│   ├── context/
│   │   └── store-context.tsx    # Cart, promos, wishlist, currency, customer auth & toasts
│   └── lib/
│       ├── xclade/              # GraphQL client, fragments, queries, mutations, mappers & facade
│       ├── demo/                # Local 13-product Demo Mode catalog & homepage content
│       └── utils.ts             # Money formatting & Tailwind class merging
├── .env.example
├── next.config.ts
└── LICENSE                      # MIT License
```

---

## Rebrand in 5 Minutes

1. **Brand copy, links, and store info**: Edit [`src/config/site.ts`](src/config/site.ts) (`brand`, `shipping`, `promo`, `mainNav`, `footer`).
2. **Colors & typography**: Adjust the `@theme inline` tokens in [`src/app/globals.css`](src/app/globals.css) (`--color-pine`, `--color-sand-gold`, `--color-surface`, `--color-stone`, `--color-cedar`, `--font-display`, `--font-sans`).
3. **Editorial imagery**: Swap files under `public/images/editorial/` (or update URLs in [`src/lib/demo/catalog.ts`](src/lib/demo/catalog.ts)). Live product images load automatically from your Xclade CDN/S3 buckets configured in [`next.config.ts`](next.config.ts).
4. **Custom GraphQL fields**: Extend [`src/lib/xclade/fragments.ts`](src/lib/xclade/fragments.ts) and [`src/lib/xclade/mappers.ts`](src/lib/xclade/mappers.ts) to project any custom product `metadata` attributes into your UI.

---

## Deploying

### Vercel (Recommended)

1. Push this repository to GitHub/GitLab/Bitbucket and import it into Vercel.
2. Add `XCLADE_STORE_URL` (and optionally `XCLADE_PUBLISHABLE_KEY` and `XCLADE_LOCALE`) under **Project Settings → Environment Variables**.
3. Deploy — Next.js App Router caching and the `/store-graphql` BFF route work automatically with zero extra configuration.

### Self-Hosted Node.js / Docker

```bash
pnpm install --frozen-lockfile
XCLADE_STORE_URL=https://api.xclade.com/stores/{shortId} pnpm build
XCLADE_STORE_URL=https://api.xclade.com/stores/{shortId} pnpm start -p 3000
```

---

## Official xclade.com Resources & Documentation

- **[xclade.com](https://xclade.com)** — Dedicated-tenant commerce cloud for B2C retail and B2B wholesale (0% platform transaction fees)
- **[docs.xclade.com](https://docs.xclade.com)** — Official developer documentation, architecture, and Remote MCP guides
- **[Headless Starter Guide](https://docs.xclade.com/docs/starter-template)** — Step-by-step setup for custom Next.js storefronts
- **[Storefront & B2B GraphQL Reference](https://docs.xclade.com/docs/graphql)** — 53 queries & 45 mutations across 22 commerce domains
- **[@xclade/sdk Reference](https://docs.xclade.com/docs/sdk)** — Zero-dependency pure GraphQL TypeScript SDK v2.1
- **[xclade Cloud Console](https://cloud.xclade.com)** — Provision a free Developer sandbox store (`$0` forever)
- **[xclade Templates Gallery](https://xclade.com/templates)** — Explore hosted Storefront Studio templates
- **[Local GraphQL Quick Reference](docs/xclade-graphql.md)** — Endpoints, headers, major-unit pricing, and `curl` test

---

## License

Released under the [MIT License](LICENSE). Free to download, customize, and use for personal or commercial storefronts built on [xclade.com](https://xclade.com).
