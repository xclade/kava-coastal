# xclade Storefront GraphQL & Platform Guide

This storefront template is built natively for **[xclade.com](https://xclade.com)** — the dedicated-tenant Go commerce cloud with isolated per-store databases, sub-50ms Storefront GraphQL APIs, and 0% platform transaction fees.

---

## Official xclade Documentation (`docs.xclade.com`)

- **[xclade.com](https://xclade.com)** — Platform overview, pricing, and free Developer sandbox signup
- **[xclade Developer Documentation](https://docs.xclade.com)** — Complete developer hub & architecture guides
- **[Headless Starter Storefronts](https://docs.xclade.com/docs/starter-template)** — Deploying custom Next.js storefronts on xclade
- **[Storefront & B2B GraphQL Guide](https://docs.xclade.com/docs/graphql)** — 53 queries & 45 mutations across 22 commerce domains
- **[GraphQL Schema Reference](https://docs.xclade.com/docs/graphql/schema-reference)** — Full schema types, inputs, and pagination
- **[@xclade/sdk TypeScript Reference](https://docs.xclade.com/docs/sdk)** — Zero-dependency pure GraphQL TypeScript SDK v2.1
- **[xclade Cloud Console](https://cloud.xclade.com)** — Provision stores, Publishable API Keys, Snapshot Vault backups, and custom domains
- **[xclade Templates Gallery](https://xclade.com/templates)** — Browse hosted B2C Retail and B2B Wholesale templates

---

## Storefront GraphQL Endpoints

Every store on [xclade.com](https://xclade.com) exposes Storefront & B2B GraphQL through:

1. **Unified Store Gateway (Recommended):**
   ```text
   POST https://api.xclade.com/stores/{storeKey}/graphql
   ```
   `{storeKey}` accepts your store's `shortId`, `slug`, or `UUID`. Set `XCLADE_STORE_URL=https://api.xclade.com/stores/{shortId}` in `.env.local`.

2. **First-Party Custom Domain:**
   ```text
   POST https://{your-domain}/graphql
   ```
   Verified custom domains connected in [xclade Cloud Console](https://cloud.xclade.com) automatically expose first-party `/graphql`. Set `XCLADE_STORE_URL=https://{your-domain}`.

---

## Request Headers

This starter's server GraphQL client (`src/lib/xclade/client.ts`) and local BFF proxy (`src/app/store-graphql/route.ts`) send:

| Header | Purpose |
| :--- | :--- |
| `Content-Type: application/json` | Standard GraphQL JSON request body |
| `X-Xclade-Request: true` | Explicit request header expected by xclade edge & CORS rules |
| `X-Xclade-Publishable-Key: pk_live_...` | Optional server-only key scoping catalog, pricing, and carts to a Sales Channel |
| `X-Xclade-Locale: <locale>` | Optional locale override (e.g. `ar-SA`, `fr-FR`) |
| `Authorization: Bearer <token>` | Forwarded customer JWT after `login(actor_type: customer)` |

---

## Key Conventions

- **Major-Unit Pricing:** xclade Storefront GraphQL returns all monetary amounts (`calculated_amount`, `original_amount`, `unit_price`, `subtotal`, `discount_total`, `shipping_total`, `tax_total`, `total`) in **major currency units** (for example, `228` represents `$228.00`). Never divide amounts by `100`.
- **Zero-CORS Browser Mutations:** Client components call `POST /store-graphql` on the same Next.js origin, which forwards to `${XCLADE_STORE_URL}/graphql` server-side while injecting `X-Xclade-Publishable-Key`.
- **Automatic Demo Mode Fallback:** If `XCLADE_STORE_URL` is blank (or if a freshly provisioned store has 0 published products), the storefront renders the bundled 13-garment KOVA demo catalog so local previews never fail.

---

## Quick `curl` Smoke Test

Verify your store's live GraphQL endpoint before deploying:

```bash
curl -X POST https://api.xclade.com/stores/{shortId}/graphql \
  -H "Content-Type: application/json" \
  -H "X-Xclade-Request: true" \
  -H "X-Xclade-Publishable-Key: pk_live_..." \
  -d '{
    "query": "query GetProducts($currency: String!) { products(limit: 5, pricing_context: { currency_code: $currency }) { count products { id title handle variants { id sku calculated_price { calculated_amount currency_code } } } } }",
    "variables": { "currency": "usd" }
  }'
```
