"use client";

import { useState, type FormEvent } from "react";
import { formatKobo } from "@/lib/currency";

interface OrderResult {
  orderNumber: string;
  status: string;
  totalAmount: number;
  items: { product: { name: string }; quantity: number; unitPrice: number }[];
}

export default function OrderLookupPage() {
  const [order, setOrder] = useState<OrderResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setOrder(null);

    const form = new FormData(event.currentTarget);
    const orderNumber = String(form.get("orderNumber") ?? "");
    const email = String(form.get("email") ?? "");

    const response = await fetch(
      `/api/orders/lookup?orderNumber=${encodeURIComponent(orderNumber)}&email=${encodeURIComponent(email)}`
    );
    const json = await response.json().catch(() => null);
    setLoading(false);

    if (!response.ok) {
      setError(json?.error ?? "Order not found");
      return;
    }

    setOrder(json.order);
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6">
      <h1 className="text-2xl font-semibold tracking-tight">Track your order</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input
          name="orderNumber"
          required
          placeholder="Order number (e.g. VC-20260101-AB12CD)"
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />
        <input
          name="email"
          type="email"
          required
          placeholder="Email used at checkout"
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-md bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-700 disabled:opacity-60"
        >
          {loading ? "Looking up..." : "Track order"}
        </button>
      </form>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {order && (
        <div className="rounded-lg border border-neutral-200 bg-white p-4">
          <p className="text-sm font-medium">
            Order {order.orderNumber} — <span className="uppercase">{order.status}</span>
          </p>
          <ul className="mt-2 flex flex-col gap-1 text-sm text-neutral-600">
            {order.items.map((item, index) => (
              <li key={index}>
                {item.product.name} x {item.quantity} — {formatKobo(item.unitPrice * item.quantity)}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-sm font-semibold">Total: {formatKobo(order.totalAmount)}</p>
        </div>
      )}
    </div>
  );
}
