# Verscomall

Single-vendor e-commerce storefront (NGN) built with Next.js, Prisma/PostgreSQL, and Paystack + Monnify checkout. Each product can either accept online payment (Buy Now / Add to Cart) or show a "Request a Quote" lead form, toggled per-product by the admin.

See [docs/PRD.md](docs/PRD.md), [docs/TECH_STACK.md](docs/TECH_STACK.md), [docs/WORKFLOW.md](docs/WORKFLOW.md), and [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md) for the full plan. [TODO.md](TODO.md) tracks build progress.

## Local development

1. Copy `.env.example` to `.env` and fill in values (defaults work for local Postgres).
2. Start Postgres: `docker compose up -d`
3. Install dependencies: `npm install`
4. Run migrations + seed the admin account: `npm run db:migrate` then `npm run db:seed`
5. Start the dev server: `npm run dev`
6. Storefront: <http://localhost:3000> — Admin: <http://localhost:3000/admin> (sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`)

## Payments

Paystack and Monnify keys go in `.env` (`PAYSTACK_*` / `MONNIFY_*`). Use each provider's test/sandbox keys during development, and register the webhook URLs (`/api/webhooks/paystack`, `/api/webhooks/monnify`) in their dashboards once deployed.

## Deployment (VPS)

Production Docker setup lives in `docker/` (`Dockerfile`, `docker-compose.prod.yml`, `nginx.conf`). See [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md) Phase 5 for the full VPS deployment checklist.
