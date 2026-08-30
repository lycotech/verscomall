# TODO — Verscomall

Derived from [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md). Check off as you go.

## Phase 0 — Setup
- [x] Scaffold Next.js (TypeScript, App Router) + Tailwind
- [x] Set up Postgres via Docker for local dev — `docker-compose.yml` written; needs Docker Desktop running to start it
- [x] Add Prisma, connect to DB — schema + `src/lib/prisma.ts` written; migration not yet run (blocked on Docker)
- [x] `.env.example` with all required vars
- [x] Base layout + NGN currency formatting helper

## Phase 1 — Catalog + admin auth
- [x] Prisma schema: Admin, Category, Product, ProductImage
- [ ] Run initial migration — blocked on Docker Desktop being started
- [x] Admin login (auth-protected `/admin` routes)
- [x] Admin: create/edit/delete product (incl. `paymentEnabled` toggle, price required only when enabled)
- [ ] Admin: image upload to object storage — v1 uses pasted image URLs instead; revisit once object storage is set up
- [x] Admin: category CRUD
- [x] Storefront: home page (product grid, with category filter)
- [x] Storefront: product detail page
- [x] Product detail: conditional render — Buy Now/Add to Cart (enabled) vs Request a Quote (disabled)

## Phase 2 — Cart + checkout + payments
- [x] Cart store (Zustand + localStorage)
- [x] Cart page (view/update/remove items)
- [x] Checkout page (shipping form + provider choice: Paystack/Monnify)
- [x] `POST /api/checkout` — create pending Order + call provider initialize API
- [x] Paystack: initialize transaction
- [x] Paystack: webhook handler + signature verification
- [x] Monnify: initialize transaction
- [x] Monnify: webhook handler + signature verification
- [x] Order status idempotency (safe on duplicate webhook delivery)
- [x] Confirming-payment / order confirmation page
- [x] Email: order confirmation (customer)
- [x] Email: new order notification (admin)
- [ ] End-to-end test against real Paystack/Monnify sandbox keys — blocked on API keys + DB

## Phase 3 — Quote requests
- [x] Quote request form on disabled-payment products
- [x] `POST /api/quotes`
- [x] Email: quote confirmation (customer)
- [x] Email: new quote-request notification (admin)
- [x] Admin: quote requests list
- [x] Admin: update quote status (New/Contacted/Closed)

## Phase 4 — Admin orders + polish
- [x] Admin: orders list
- [x] Admin: order detail + status update (fulfilled/cancelled)
- [x] Guest order lookup page (order number + email)
- [x] Out-of-stock handling (basic: blocks add-to-cart/checkout when stock is 0/insufficient)
- [x] Admin dashboard summary (recent orders, open quotes, low stock)
- [x] SEO: metadata, sitemap, OpenGraph for products
- [x] Structured error logging (`src/lib/logger.ts`) wired into webhooks/checkout — swap in Sentry once a DSN exists
- [x] Unit tests (Vitest, 36 tests) + Playwright e2e (buy-now flow, quote flow) — `npm test` / `npm run test:e2e`

## Phase 5 — VPS deployment
- [x] Dockerfile + docker-compose.prod.yml (app, postgres, migrate, nginx)
- [x] Nginx reverse proxy config (HTTP first, HTTPS block ready to uncomment post-certbot)
- [ ] Certbot / Let's Encrypt HTTPS — run once a real domain points at the VPS
- [ ] Provision VPS (Ubuntu 22.04), install Docker
- [ ] Configure production `.env.production` on VPS (secrets never committed)
- [x] GitHub Actions: CI build check on PR/push (`.github/workflows/ci.yml`)
- [ ] GitHub Actions: enable SSH deploy (`.github/workflows/deploy.yml` exists but needs VPS secrets + repo)
- [ ] DB backup cron (`pg_dump` → object storage, daily)
- [ ] Register production webhook URLs in Paystack + Monnify dashboards
- [ ] Test both providers with a real live-mode transaction before go-live

## Phase 6 — Launch checklist
- [ ] Paystack account verified, live keys in use
- [ ] Monnify account verified, live keys in use
- [ ] Terms, privacy, refund/return policy pages published
- [ ] Domain + DNS + HTTPS confirmed
- [ ] Final e2e: buy-now via Paystack, buy-now via Monnify, quote-request submission
- [ ] Monitoring/alerts confirmed working (Sentry + uptime check)
