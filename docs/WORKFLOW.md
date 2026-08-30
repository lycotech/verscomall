# Workflows — Verscomall

## 1. Admin: creating a product (the payment toggle)

```
Admin logs in → Products → New Product
  → fills name, description, images, category, stock
  → sets "Enable Payment" toggle
      ├─ ON  → price field becomes required
      │        → storefront will show price + "Buy Now" / "Add to Cart"
      └─ OFF → price field optional (internal reference only, not shown)
               → storefront will show "Request a Quote" instead of a buy button
  → Save → product listed as Draft or Active
```

Validation rule: a product cannot be published with `paymentEnabled = true` and no price.

## 2. Customer: buying a payment-enabled product

```
Browse catalog → Product page (paymentEnabled = true, price shown)
  → "Add to Cart" or "Buy Now"
  → Cart → Checkout
      → enter name, email, phone, delivery address
      → choose payment provider: Paystack | Monnify
  → Order created with status = "pending"
  → redirect to provider's hosted payment page
  → customer pays on Paystack/Monnify's page (we never see card details)
  → provider redirects back to our "confirming payment" page
      (this page polls/waits — it does NOT itself mark the order paid)
  → provider sends a webhook to our server (async, source of truth)
      → webhook signature verified
      → order status updated: "paid" (or "failed")
      → confirmation email sent to customer
      → notification email sent to admin
  → confirming-payment page reflects the final status once the webhook lands
```

## 3. Customer: requesting a quote on a payment-disabled product

```
Browse catalog → Product page (paymentEnabled = false, no price/buy button)
  → "Request a Quote" button
  → Quote form: name, email, phone, quantity (optional), message
  → Submit
  → QuoteRequest saved (status = "new"), linked to the product
  → confirmation shown to customer ("We'll get back to you")
  → confirmation email sent to customer
  → notification email sent to admin
  → Admin dashboard → Quote Requests → sees new lead
      → admin follows up manually (email / phone / WhatsApp) — outside the app
      → admin updates status: New → Contacted → Closed
```

No payment happens inside the app for this path in v1 — see phase-2 note below.

## 4. Admin: managing orders

```
Admin dashboard → Orders → list (filter by status: pending/paid/failed/fulfilled/cancelled)
  → open an order → see items, customer info, payment provider + reference
  → mark as "fulfilled" once shipped/delivered (manual status update)
```

## 5. Payment webhook handling (both providers)

```
Provider sends POST to /api/webhooks/{paystack|monnify}
  → verify signature/HMAC against raw request body
  → look up order by providerReference
  → if event = successful charge:
      → if order not already "paid" → mark "paid", record payload, send emails
      → if already "paid" → acknowledge 200, do nothing (idempotency)
  → if event = failed charge:
      → mark order "failed"
  → always respond 200 quickly; heavy work (emails) can be fire-and-forget
    or queued (BullMQ) once volume justifies it
```

## 6. Phase-2 upgrade path (not v1): admin-issued payable quotes

If later you want a quote request to convert into an online payment (rather than being handled fully offline), the flow would extend as:

```
Admin opens a QuoteRequest → enters a quoted price → "Send Quote"
  → customer receives an email with a secure link
  → link opens a checkout pre-filled with the admin's quoted price
  → customer pays via Paystack/Monnify like a normal order
  → QuoteRequest status → "converted", linked Order created
```

This requires: a `quotedPrice` + `quoteLink token` field on `QuoteRequest`, a token-authenticated checkout page, and conversion logic. Flagged as future work in [PRD.md](PRD.md) §7 — not part of v1 scope.
