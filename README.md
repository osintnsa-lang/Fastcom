# SvelteShop Admin

A **complete, production-ready 3-worker e-commerce boilerplate** built with Svelte 5 + TypeScript, architected for **Cloudflare's edge platform**.

## Architecture — 3 Workers

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Website       │     │   Admin         │     │   Backend       │
│   Worker        │◄────│   Worker        │◄────│   Worker        │
│ (Storefront)    │     │ (Dashboard)     │     │ (API Layer)     │
└─────────────────┘     └─────────────────┘     └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 ▼
                    ┌─────────────────────┐
                    │   Cloudflare D1     │
                    │   (SQLite Database) │
                    ├─────────────────────┤
                    │   Cloudflare KV     │
                    │   (Cache/Config)    │
                    ├─────────────────────┤
                    │   Cloudflare R2     │
                    │   (Media Storage)   │
                    └─────────────────────┘
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Runtime** | Bun |
| **Backend** | Hono + Zod + Better Auth |
| **Frontend** | SvelteKit + Svelte 5 |
| **ORM** | Drizzle ORM |
| **Database** | Cloudflare D1 |
| **Cache** | Cloudflare KV + In-memory + D1 (3-tier) |
| **Styling** | Tailwind CSS v4 + tailwind-variants |
| **UI** | Bits-UI / Radix UI + Lucide-Svelte |
| **Scrolling** | Lenis |
| **Deployment** | Cloudflare Workers / Pages |

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) >= 1.1
- [Node.js](https://nodejs.org) >= 20
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/) (`bun install -g wrangler`)
- A Cloudflare account with D1, KV, and R2 enabled

### Installation

```bash
# Clone the repository
git clone https://github.com/osintnsa-lang/Fastcom.git
cd Fastcom

# Install dependencies
bun install

# Set up environment variables
cp .env.example .env
# Edit .env with your Cloudflare account details
```

### Database Setup

```bash
# Generate D1 migrations from Drizzle schema
cd packages/shared-schema
bun run db:generate

# Apply migrations locally
bun run db:migrate

# (Optional) Seed sample data
bun run db:seed
```

## Running Locally

You need to run all 3 workers simultaneously:

```bash
# Terminal 1: Backend Worker (API)
cd workers/backend
bun run dev

# Terminal 2: Website Worker (Storefront)
cd workers/website
bun run dev

# Terminal 3: Admin Worker (Dashboard)
cd workers/admin
bun run dev
```

The workers will be available at:
- **Backend API**: `http://localhost:8787`
- **Website Storefront**: `http://localhost:5173`
- **Admin Dashboard**: `http://localhost:5174`

## Project Structure

```
svelteshop-monorepo/
├── packages/
│   ├── shared-schema/       # Drizzle ORM schema, types, Zod validations
│   │   └── src/schema/      # 30+ entity tables with relations
│   ├── connector-registry/  # Connector plugin system core
│   ├── connectors/          # Built-in connectors (Wishlist, etc.)
│   └── shared-ui/           # Shared UI component library
├── workers/
│   ├── backend/             # Hono API + Better Auth + 3-tier cache
│   │   ├── src/routes/      # CRUD routes, auth, integrations
│   │   └── src/middleware/   # Auth, caching middleware
│   ├── website/             # Customer-facing storefront
│   │   ├── src/routes/      # Products, checkout, account pages
│   │   └── src/lib/         # Components, stores, utils
│   └── admin/               # Admin dashboard
│       ├── src/routes/      # 17 management modules
│       └── src/lib/         # 48+ UI components, charts
├── wrangler.toml            # Cloudflare Workers config
├── package.json             # Bun workspace root
└── tsconfig.json            # Shared TypeScript config
```

## Deploying to Cloudflare

```bash
# Deploy all 3 workers
cd workers/backend && wrangler deploy
cd workers/website && wrangler pages deploy
cd workers/admin && wrangler pages deploy
```

## Admin Modules

| Module | Features |
|--------|----------|
| **Products** | CRUD, variants, inventory, categories, SEO |
| **Orders** | Lifecycle, refunds, invoices, fulfillment |
| **Customers** | Profiles, history, segments, activity |
| **Analytics** | Sales, revenue, traffic, conversions |
| **Marketing** | Coupons, discounts, tiered pricing |
| **Content** | Pages, blog, media library, menus |
| **Payments** | Gateway config, transactions, refunds |
| **Wallet** | Credit system, top-ups, loyalty |
| **Bookings** | Service bookings, scheduling |
| **Cart Recovery** | Email/SMS triggers, analytics |
| **Search** | Autocomplete config, search analytics |
| **Settings** | Shipping, tax, gateways, team roles |
| **Connectors** | Plugin management UI |

## Storefront Features

- Product browsing with search & autocomplete
- Product Comparison tool
- Recently Viewed products
- Guest Checkout flow
- Customer Reviews & ratings
- Promo Codes at checkout
- Wallet credit usage
- Customer Account Dashboard (profile, orders, services, wallet)

## Connector Architecture

The core system is locked. Add features via connectors:

```bash
# Create a new connector
cp -r packages/connectors/wishlist packages/connectors/my-feature
# Edit and register in packages/connectors/src/index.ts
```

Connectors automatically mount routes, sidebar items, dashboard widgets, and DB extensions.

## Built-in Integrations

- Google Search Console / Site Verification
- Google Analytics / Tag Manager
- Facebook/Meta Pixel
- Custom head/body scripts
- Webhook management
- Email service provider
- OG / SEO meta injection
- Payment gateway wiring

## License

MIT — see [LICENSE](LICENSE)