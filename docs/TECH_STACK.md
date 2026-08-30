# Tech Stack Recommendation — Verscomall

Optimized for: one VPS, one deployable unit, small team/solo maintenance, NGN/Paystack/Monnify, good SEO for product pages.

## Recommended stack (monolith on one VPS)

| Layer | Choice | Why |
|---|---|---|
| Frontend + backend | **Next.js 14+ (App Router, TypeScript)** | One codebase serves storefront pages (SSR/ISR for SEO) and API/route handlers for checkout, webhooks, admin. Avoids running/deploying a separate backend service on the VPS. |
| Styling/UI | **Tailwind CSS** + a small headless component set (Radix UI or shadcn/ui) | Fast to build a clean storefront + admin UI without a heavy design system. |
| Database | **PostgreSQL** | Relational data (products, orders, order items, quotes) fits relational modeling well; battle-tested on a VPS via Docker. |
| ORM | **Prisma** | Type-safe queries, easy migrations, good fit with Next.js/TypeScript. |
| Admin/customer auth | **NextAuth.js (Auth.js)** with credentials provider for admin; guest checkout for customers (no forced accounts in v1) | Keeps auth simple; avoids building a customer account system that isn't needed for v1's guest-checkout model. |
| Cart state | **Zustand** (client) + cart persisted to `localStorage`, submitted as a payload at checkout | Lightweight, no need for a server-side cart table when checkout is guest-only. |
| Server data fetching | **TanStack Query** (admin dashboard) | Simplifies loading/caching states in the admin UI. |
| Validation | **Zod** | Shared validation schemas between client forms and API route handlers. |
| Payments | **Paystack** (REST API + webhooks) and **Monnify** (REST API + webhooks) | Both are NGN-native, support hosted checkout pages (no PCI burden on us), and are the two explicitly required. |
| Transactional email | **Nodemailer** via SMTP (e.g. Zoho Mail, or a transactional provider like Resend/Postmark if budget allows) | Order confirmations, admin notifications, quote-request emails. |
| Image handling | **S3-compatible object storage** (e.g. Cloudflare R2 or DigitalOcean Spaces) instead of local VPS disk | Keeps the VPS disk small, survives redeploys, easy CDN in front of it. Local disk + Nginx static serving is an acceptable fallback if you want zero extra cost initially. |
| Background jobs (optional, add when needed) | **BullMQ + Redis** | For retrying failed webhook processing / emails. Not required for v1 launch; add once volume justifies it. |
| Containerization | **Docker + docker-compose** | Reproducible deploys: `app`, `postgres`, (optional `redis`), `nginx` services defined declaratively. |
| Reverse proxy / TLS | **Nginx** + **Certbot (Let's Encrypt)** | Standard, well-documented VPS pattern for HTTPS + routing. |
| Process management | Handled by Docker restart policies (`restart: unless-stopped`) | No need for PM2 if the app runs inside Docker. |
| CI/CD | **GitHub Actions** → SSH into VPS → `git pull` + `docker compose up -d --build` | Simple, no extra infra (no need for a separate CD platform). |
| Error monitoring | **Sentry** (free tier is enough initially) | Catches production errors, especially payment webhook failures. |
| Testing | **Vitest** (unit) + **Playwright** (e2e for checkout/quote flows) | Checkout and payment flows are exactly the kind of thing you want e2e-covered before every deploy. |

## Why a monolith instead of separate frontend/backend services

On a single VPS, running one containerized Next.js app is simpler to deploy, monitor, and back up than coordinating a separate API service + separate frontend + reverse proxy rules for both. Next.js Route Handlers are sufficient for REST-style endpoints (checkout, webhooks, admin CRUD, quote submission). If the store later needs a fully decoupled API (e.g. for a future mobile app), the route handlers can be extracted into a standalone service without redesigning the data model.

## Payment integration notes

- **Paystack**: use `paystack.co/transaction/initialize` to start a transaction, redirect to `authorization_url`, verify via webhook (`x-paystack-signature` HMAC-SHA512) and/or the verify-transaction endpoint.
- **Monnify**: use the "Initialize Transaction" API to get a `checkoutUrl`, redirect the customer, verify via Monnify's webhook (validate the `monnify-signature` header) and/or the transaction status endpoint.
- Treat **webhooks as the source of truth** for order status; the browser redirect back to your site is only used to show the customer a "processing/confirming" state, never to directly mark an order paid.
- Store `paymentProvider`, `providerReference`, and raw webhook payload (for auditing/dispute resolution) on the order.

## Suggested VPS sizing (starting point)

- 2 vCPU / 4GB RAM Ubuntu 22.04 VPS (e.g. Hetzner, DigitalOcean, Contabo, Linode — any standard provider) is plenty for a launch-stage single-vendor store running Next.js + Postgres in Docker on one box. Scale up (or split DB to a managed Postgres) only once traffic/data justifies it.
