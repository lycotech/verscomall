"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useCartStore, cartTotal } from "@/store/cart";
import { formatKobo } from "@/lib/currency";
import { useHasMounted } from "@/lib/useHasMounted";

export default function CheckoutPage() {
  const { items, clear } = useCartStore();
  const router = useRouter();
  const mounted = useHasMounted();
  const [provider, setProvider] = useState<"PAYSTACK" | "MONNIFY">("PAYSTACK");
  const [status, setStatus] = useState<"idle" | "submitting" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (mounted && items.length === 0) {
      router.replace("/cart");
    }
  }, [mounted, items.length, router]);

  if (!mounted || items.length === 0) return null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setError(null);

    const form = new FormData(event.currentTarget);
    const payload = {
      customerName: String(form.get("customerName") ?? ""),
      email: String(form.get("email") ?? ""),
      phone: String(form.get("phone") ?? ""),
      shippingAddress: String(form.get("shippingAddress") ?? ""),
      provider,
      items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
    };

    const response = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const json = await response.json().catch(() => null);

    if (!response.ok) {
      setError(json?.error ?? "Checkout failed. Please try again.");
      setStatus("idle");
      return;
    }

    clear();
    window.location.href = json.redirectUrl;
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <h1 className="text-2xl font-semibold tracking-tight">Checkout</h1>

      <div className="rounded-lg border border-neutral-200 bg-white p-4">
        <p className="text-sm font-medium text-neutral-600">Order total</p>
        <p className="text-xl font-semibold">{formatKobo(cartTotal(items))}</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input
          name="customerName"
          required
          placeholder="Full name"
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            name="email"
            type="email"
            required
            placeholder="Email address"
            className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
          />
          <input
            name="phone"
            required
            placeholder="Phone number"
            className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>
        <textarea
          name="shippingAddress"
          required
          rows={3}
          placeholder="Delivery address"
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm font-medium text-neutral-700">Payment method</legend>
          <label className="flex items-center gap-2 rounded-md border border-neutral-300 px-3 py-2 text-sm has-checked:border-neutral-900">
            <input
              type="radio"
              name="provider"
              checked={provider === "PAYSTACK"}
              onChange={() => setProvider("PAYSTACK")}
            />
            Paystack
          </label>
          <label className="flex items-center gap-2 rounded-md border border-neutral-300 px-3 py-2 text-sm has-checked:border-neutral-900">
            <input
              type="radio"
              name="provider"
              checked={provider === "MONNIFY"}
              onChange={() => setProvider("MONNIFY")}
            />
            Monnify
          </label>
        </fieldset>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={status === "submitting"}
          className="rounded-md bg-neutral-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-neutral-700 disabled:opacity-60"
        >
          {status === "submitting" ? "Redirecting to payment..." : "Pay now"}
        </button>
      </form>
    </div>
  );
}
