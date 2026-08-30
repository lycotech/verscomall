# Implementation Plan — Verscomall

Reference stack: see [TECH_STACK.md](TECH_STACK.md). Reference behavior: see [PRD.md](PRD.md) and [WORKFLOW.md](WORKFLOW.md).

## 1. Data model (Prisma sketch)

```prisma
model Admin {
  id           String   @id @default(cuid())
  email        String   @unique
  passwordHash String
  createdAt    DateTime @default(now())
}

model Category {
  id       String    @id @default(cuid())
  name     String
  slug     String    @unique
  products Product[]
}

model Product {
  id             String        @id @default(cuid())
  name           String
  slug           String        @unique
  description    String
  price          Int?          // kobo, nullable when paymentEnabled = false
  stock          Int           @default(0)
  status         ProductStatus @default(DRAFT)
  paymentEnabled Boolean       @default(true)
  categoryId     String?
  category       Category?     @relation(fields: [categoryId], references: [id])
  images         ProductImage[]
  orderItems     OrderItem[]
  quoteRequests  QuoteRequest[]
  createdAt      DateTime      @default(now())
  updatedAt      DateTime      @updatedAt
}

model ProductImage {
  id        String  @id @default(cuid())
  productId String
  product   Product @relation(fields: [productId], references: [id])
  url       String
  position  Int     @default(0)
}

enum ProductStatus {
  DRAFT
  ACTIVE
}

model Order {
  id                String        @id @default(cuid())
  orderNumber       String        @unique
  customerName      String
  email             String
  phone             String
  shippingAddress   String
  status            OrderStatus   @default(PENDING)
  paymentProvider   PaymentProvider
  providerReference String        @unique
  totalAmount       Int           // kobo
  currency          String        @default("NGN")
  items             OrderItem[]
  webhookPayload    Json?
  createdAt         DateTime      @default(now())
  updatedAt         DateTime      @updatedAt
}

model OrderItem {
  id        String  @id @default(cuid())
  orderId   String
  order     Order   @relation(fields: [orderId], references: [id])
  productId String
  product   Product @relation(fields: [productId], references: [id])
  quantity  Int
  unitPrice Int     // kobo, snapshot at purchase time
}

enum OrderStatus {
  PENDING
  PAID
  FAILED
  FULFILLED
  CANCELLED
}

enum PaymentProvider {
  PAYSTACK
  MONNIFY
}

model QuoteRequest {
  id        String       @id @default(cuid())
  productId String
  product   Product      @relation(fields: [productId], references: [id])
  name      String
  email     String
  phone     String
  quantity  Int?
  message   String?
  status    QuoteStatus  @default(NEW)
  createdAt DateTime     @default(now())
}

enum QuoteStatus {
  NEW
  CONTACTED
  CLOSED
}
```

Money stored as integer kobo (not float) to avoid rounding issues; format to ₦ on display.

## 2. API routes (Next.js Route Handlers)

Public:
- `GET /api/products` — list (filter by category, search, pagination)
- `GET /api/products/[slug]` — detail
- `GET /api/categories`
- `POST /api/checkout` — validates cart payload + shipping info → creates `Order (PENDING)` → calls Paystack or Monnify "initialize transaction" → returns redirect URL
- `POST /api/webhooks/paystack` — verify signature → update order → send emails
- `POST /api/webhooks/monnify` — verify signature → update order → send emails
- `POST /api/quotes` — create `QuoteRequest` → send emails
- `GET /api/orders/lookup?orderNumber=&email=` — guest order status lookup

Admin (auth-protected):
- `POST /api/admin/login`
- `GET|POST /api/admin/products`, `GET|PUT|DELETE /api/admin/products/[id]`
- `GET|POST /api/admin/categories`
- `GET /api/admin/orders`, `GET|PATCH /api/admin/orders/[id]`
- `GET /api/admin/quotes`, `PATCH /api/admin/quotes/[id]`

## 3. Folder structure (Next.js App Router)

```
src/
  app/
    (storefront)/
      page.tsx                 // home
      products/[slug]/page.tsx
      category/[slug]/page.tsx
      cart/page.tsx
      checkout/page.tsx
      checkout/confirming/page.tsx
      quote/[productSlug]/page.tsx
    admin/
      login/page.tsx
      dashboard/page.tsx
      products/page.tsx
      products/[id]/page.tsx
      orders/page.tsx
      quotes/page.tsx
    api/
      products/route.ts
      products/[slug]/route.ts
      checkout/route.ts
      webhooks/paystack/route.ts
      webhooks/monnify/route.ts
      quotes/route.ts
      admin/... 
  lib/
    prisma.ts
    auth.ts
    payments/paystack.ts
    payments/monnify.ts
    email.ts
    validation/ (zod schemas)
  components/
    storefront/
    admin/
  store/
    cart.ts                    // zustand
prisma/
  schema.prisma
docker/
  Dockerfile
  docker-compose.yml
  nginx.conf
```

## 4. Phased plan

### Phase 0 — Project setup
- Scaffold Next.js + TypeScript + Tailwind.
- Set up Prisma + Postgres (local Docker for dev).
- Set up env var handling (`.env.local`, `.env.example`), Zod-validated config.
- Base layout, design tokens, Nigeria/NGN formatting utility.

### Phase 1 — Catalog + admin auth
- Prisma schema + migrations (Product, Category, ProductImage, Admin).
- Admin login (NextAuth credentials or custom JWT).
- Admin: product CRUD (incl. `paymentEnabled` toggle + image upload to object storage).
- Admin: category CRUD.
- Storefront: home, category, product detail pages (SSR/ISR).
- Product detail conditionally renders Buy Now vs Request Quote based on `paymentEnabled`.

### Phase 2 — Cart + checkout + payments
- Cart (Zustand + localStorage), add/remove/update quantity.
- Checkout page: shipping form + provider choice.
- `/api/checkout`: creates pending Order, calls Paystack/Monnify initialize.
- Paystack integration: initialize + webhook + signature verification.
- Monnify integration: initialize + webhook + signature verification.
- Order confirmation / confirming-payment page.
- Transactional emails (order confirmation, admin new-order notice).

### Phase 3 — Quote requests
- Quote request form + `/api/quotes`.
- Admin quote requests list + status updates.
- Email notifications (customer confirmation, admin new-lead notice).

### Phase 4 — Admin orders + polish
- Admin orders list/detail + status updates (fulfilled/cancelled).
- Guest order lookup page.
- Low-stock handling (basic: hide/mark out-of-stock when stock = 0).
- Basic dashboard summary counts.
- SEO pass (metadata, sitemap, OpenGraph for product pages).
- Error monitoring (Sentry) wired in.

### Phase 5 — VPS deployment
- Dockerize app; docker-compose with `app` + `postgres` (+ `redis` if used).
- Nginx reverse proxy config + Certbot for HTTPS.
- Provision VPS (Ubuntu 22.04), install Docker, clone repo, set `.env`.
- GitHub Actions: build check + SSH deploy on push to `main`.
- DB backup cron (`pg_dump` to object storage, daily).
- Smoke test both payment providers in their live/production mode with a real small transaction before go-live.

### Phase 6 — Launch checklist
- Paystack/Monnify accounts fully verified (live keys, not test keys).
- Webhook URLs registered in both provider dashboards, pointing at the production domain.
- Legal pages: terms, privacy, refund/return policy (Paystack/Monnify may require these for approval).
- Domain + DNS + HTTPS verified.
- Final e2e run: buy-now purchase (both providers) + quote-request submission.

## 5. Environment variables (draft list)

```
DATABASE_URL=
NEXTAUTH_SECRET=
ADMIN_SESSION_SECRET=
PAYSTACK_SECRET_KEY=
PAYSTACK_PUBLIC_KEY=
MONNIFY_API_KEY=
MONNIFY_SECRET_KEY=
MONNIFY_CONTRACT_CODE=
SMTP_HOST= / SMTP_USER= / SMTP_PASS=
OBJECT_STORAGE_ENDPOINT= / ACCESS_KEY / SECRET_KEY / BUCKET
APP_BASE_URL=
```

See [../TODO.md](../TODO.md) for the actionable checklist derived from this plan.
