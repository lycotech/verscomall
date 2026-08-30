"use client";

import { useState, type FormEvent } from "react";

interface QuoteRequestFormProps {
  productId: string;
}

export function QuoteRequestForm({ productId }: QuoteRequestFormProps) {
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setError(null);

    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const payload = {
      productId,
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      phone: String(form.get("phone") ?? ""),
      quantity: form.get("quantity") ? Number(form.get("quantity")) : null,
      message: String(form.get("message") ?? "") || null,
    };

    const response = await fetch("/api/quotes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (response.ok) {
      setStatus("success");
      formElement.reset();
    } else {
      const json = await response.json().catch(() => null);
      setError(json?.error?.formErrors?.[0] ?? "Something went wrong. Please try again.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-md border border-green-200 bg-green-50 p-4 text-sm text-green-800">
        Thanks — we&apos;ve received your request and will get back to you shortly.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <input
          name="name"
          required
          placeholder="Your name"
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />
        <input
          name="phone"
          required
          placeholder="Phone number"
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />
      </div>
      <input
        name="email"
        type="email"
        required
        placeholder="Email address"
        className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
      />
      <input
        name="quantity"
        type="number"
        min={1}
        placeholder="Quantity (optional)"
        className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
      />
      <textarea
        name="message"
        rows={3}
        placeholder="Anything else we should know? (optional)"
        className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={status === "submitting"}
        className="rounded-md bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-700 disabled:opacity-60"
      >
        {status === "submitting" ? "Sending..." : "Request a quote"}
      </button>
    </form>
  );
}
