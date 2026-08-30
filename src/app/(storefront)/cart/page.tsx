"use client";

import Link from "next/link";
import { useCartStore, cartTotal } from "@/store/cart";
import { formatKobo } from "@/lib/currency";
import { useHasMounted } from "@/lib/useHasMounted";

export default function CartPage() {
  const { items, removeItem, setQuantity } = useCartStore();
  const mounted = useHasMounted();

  if (!mounted) return null;

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <p className="text-neutral-600">Your cart is empty.</p>
        <Link href="/" className="text-sm font-medium underline">
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold tracking-tight">Your cart</h1>

      <div className="flex flex-col divide-y divide-neutral-200 rounded-lg border border-neutral-200 bg-white">
        {items.map((item) => (
          <div key={item.productId} className="flex items-center gap-4 p-4">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-md bg-neutral-100">
              {item.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element -- arbitrary admin-supplied image URLs
                <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
              )}
            </div>
            <div className="flex-1">
              <Link href={`/products/${item.slug}`} className="text-sm font-medium hover:underline">
                {item.name}
              </Link>
              <p className="text-sm text-neutral-500">{formatKobo(item.price)}</p>
            </div>
            <input
              type="number"
              min={1}
              max={item.maxStock}
              value={item.quantity}
              onChange={(e) => setQuantity(item.productId, Number(e.target.value))}
              className="w-16 rounded-md border border-neutral-300 px-2 py-1 text-sm"
            />
            <p className="w-24 text-right text-sm font-medium">{formatKobo(item.price * item.quantity)}</p>
            <button
              onClick={() => removeItem(item.productId)}
              className="text-sm text-neutral-400 hover:text-red-600"
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between rounded-lg border border-neutral-200 bg-white p-4">
        <span className="text-sm font-medium text-neutral-600">Total</span>
        <span className="text-lg font-semibold">{formatKobo(cartTotal(items))}</span>
      </div>

      <Link
        href="/checkout"
        className="rounded-md bg-neutral-900 px-4 py-3 text-center text-sm font-medium text-white transition hover:bg-neutral-700"
      >
        Proceed to checkout
      </Link>
    </div>
  );
}
