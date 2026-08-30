"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { formatKobo } from "@/lib/currency";

type OrderStatus = "PENDING" | "PAID" | "FAILED" | "FULFILLED" | "CANCELLED";

export default function ConfirmingPaymentPage() {
  return (
    <Suspense fallback={null}>
      <ConfirmingPaymentContent />
    </Suspense>
  );
}

function ConfirmingPaymentContent() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get("orderNumber");
  const [status, setStatus] = useState<OrderStatus | null>(null);
  const [totalAmount, setTotalAmount] = useState<number | null>(null);

  useEffect(() => {
    if (!orderNumber) return;

    let cancelled = false;

    async function poll() {
      const response = await fetch(`/api/orders/status?orderNumber=${encodeURIComponent(orderNumber!)}`);
      if (!response.ok || cancelled) return;
      const json = await response.json();
      setStatus(json.order.status);
      setTotalAmount(json.order.totalAmount);
    }

    poll();
    const interval = setInterval(() => {
      if (status === "PAID" || status === "FAILED") {
        clearInterval(interval);
        return;
      }
      poll();
    }, 3000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [orderNumber, status]);

  if (!orderNumber) {
    return <p className="text-sm text-neutral-500">Missing order reference.</p>;
  }

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
      {status === "PAID" && (
        <>
          <h1 className="text-2xl font-semibold text-green-700">Payment confirmed</h1>
          <p className="text-sm text-neutral-600">
            Order <strong>{orderNumber}</strong> — {totalAmount != null && formatKobo(totalAmount)}. A confirmation
            email is on its way.
          </p>
          <Link href="/" className="text-sm font-medium underline">
            Continue shopping
          </Link>
        </>
      )}
      {status === "FAILED" && (
        <>
          <h1 className="text-2xl font-semibold text-red-700">Payment failed</h1>
          <p className="text-sm text-neutral-600">
            Order <strong>{orderNumber}</strong> could not be paid. No charge was completed.
          </p>
          <Link href="/cart" className="text-sm font-medium underline">
            Back to cart
          </Link>
        </>
      )}
      {(status === "PENDING" || status === null) && (
        <>
          <h1 className="text-xl font-semibold">Confirming your payment...</h1>
          <p className="text-sm text-neutral-600">
            Order <strong>{orderNumber}</strong>. This usually takes a few seconds.
          </p>
        </>
      )}
    </div>
  );
}
