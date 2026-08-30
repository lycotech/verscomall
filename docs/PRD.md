# Product Requirements Document — Verscomall E-Commerce Platform

Status: Draft v1
Date: 2026-08-29
Owner: Store admin (single vendor)

## 1. Summary

A single-vendor e-commerce web application selling physical products in NGN, hosted on a self-managed VPS. Two purchase paths exist **per product**:

- **Payment enabled** → customer sees price + "Buy Now" / "Add to Cart" → normal checkout via Paystack or Monnify.
- **Payment disabled** → customer sees "Request a Quote" instead of a buy button → submits a lead form; admin follows up manually (email/phone/WhatsApp) outside the checkout flow.

This is a per-product toggle set by the admin when creating/editing a product, not a site-wide mode.

## 2. Goals

- Let the admin manage a product catalog (create, edit, publish/unpublish, stock, images, categories).
- Let customers buy directly online when a product is priced-for-online-sale, using Paystack or Monnify (customer picks provider at checkout).
- Let customers request pricing for products the admin doesn't want to sell via instant checkout (custom/bulk/negotiated items), without blocking the rest of the store.
- Give the admin a single dashboard to manage products, orders, and incoming quote requests.
- Run reliably on a single VPS with straightforward deployment and backups.

## 3. Non-goals (v1)

- Multi-vendor / marketplace support.
- Multi-currency (NGN only).
- Customer reviews/ratings, loyalty points, subscriptions.
- Automated quote-to-payment conversion (admin responds off-platform for v1; see [WORKFLOW.md](WORKFLOW.md) for the phase-2 upgrade path).
- Native mobile apps.

## 4. Users

- **Admin (store owner/staff)** — manages products, categories, orders, quote requests. Single role for v1 (no granular RBAC needed yet).
- **Customer** — browses catalog, buys enabled products via guest checkout, or submits a quote request for disabled products. Customer accounts are optional for v1 (guest checkout is the primary path); order lookup by order number + email is sufficient.

## 5. Core features

### 5.1 Product catalog
- Fields: name, slug, description, price, currency (fixed NGN), images (multiple), category, stock quantity, status (draft/active), `paymentEnabled` (boolean).
- When `paymentEnabled = true`: price is required, product shows price + Buy Now/Add to Cart.
- When `paymentEnabled = false`: price becomes optional (admin may still record an internal reference price, not shown to customer, or show "Contact for pricing"), product shows a "Request a Quote" button instead of Buy Now.
- Category management (flat categories, no nested subcategories for v1).
- Basic search + category/price filtering.

### 5.2 Cart & checkout (payment-enabled products only)
- Cart holds only payment-enabled products (a disabled product can't be added to cart — it only offers "Request a Quote").
- Guest checkout: name, email, phone, delivery address.
- Checkout summary → choose payment provider: **Paystack** or **Monnify** → redirect to the provider's hosted payment page → return to an order confirmation page.
- Order created in `pending` state before redirect, moved to `paid`/`failed` via webhook (not the redirect callback alone — webhooks are the source of truth).

### 5.3 Payments — Paystack & Monnify
- Both integrated server-side; customer picks one at checkout.
- No card data touches our server — both providers use hosted payment pages/redirect flow.
- Webhook endpoints verify signatures, update order status, and are idempotent (safe to receive the same event twice).
- Store provider + provider reference on the order for reconciliation.

### 5.4 Request-for-Quote (lead capture, v1)
- Shown on any product with `paymentEnabled = false`.
- Form: name, email, phone, quantity (optional), message.
- On submit: stored as a `QuoteRequest` linked to the product; admin gets an email notification; customer sees a confirmation message (no payment involved).
- Admin dashboard lists quote requests with status: New → Contacted → Closed (manually updated by admin).

### 5.5 Admin dashboard
- Auth-gated (single admin login for v1; can extend to multiple staff logins later).
- Products: list/create/edit/delete, toggle payment on/off, manage stock and images.
- Orders: list/view, filter by status, see payment provider + reference.
- Quote requests: list/view, update status, see which product was asked about.
- Basic dashboard summary (recent orders, open quote requests, low stock).

### 5.6 Notifications
- Customer: order confirmation email on successful payment; quote-request confirmation email.
- Admin: new order email; new quote-request email.

## 6. Non-functional requirements

- **Security**: no card data stored (delegated to Paystack/Monnify); admin routes behind auth; webhook signature verification; secrets in environment variables, never committed.
- **Performance**: product listing/detail pages should be fast and indexable (SEO matters for organic discovery).
- **Reliability**: payment webhooks must be idempotent and retried safely; DB backups on the VPS.
- **Currency/locale**: NGN formatting (₦), Nigeria-appropriate address fields.
- **Responsive**: mobile-first — most Nigerian shoppers will be on mobile.
- **Hosting**: single VPS (Ubuntu), containerized for reproducible deploys, HTTPS via Let's Encrypt.

## 7. Open questions / assumptions to revisit

- Delivery/shipping cost model not yet defined (flat rate vs manual vs pickup) — treat as a config value for v1, refine later.
- Whether admin wants multiple staff logins with roles — deferred, single admin login for v1.
- Whether quote requests should later support admin sending a payable custom quote back to the customer (phase 2, see [WORKFLOW.md](WORKFLOW.md)).

See also: [TECH_STACK.md](TECH_STACK.md), [WORKFLOW.md](WORKFLOW.md), [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md), and [../TODO.md](../TODO.md).
