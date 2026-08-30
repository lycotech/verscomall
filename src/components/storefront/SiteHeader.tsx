"use client";

import Link from "next/link";
import { useCartStore } from "@/store/cart";
import { useHasMounted } from "@/lib/useHasMounted";

export function SiteHeader() {
  const items = useCartStore((state) => state.items);
  const mounted = useHasMounted();

  const itemCount = mounted ? items.reduce((sum, item) => sum + item.quantity, 0) : 0;

  return (
    <header className="border-b border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Verscomall
        </Link>
        <nav className="flex items-center gap-6 text-sm">
          <Link href="/" className="hover:text-neutral-600">
            Shop
          </Link>
          <Link href="/orders/lookup" className="hover:text-neutral-600">
            Track order
          </Link>
          <Link href="/cart" className="relative hover:text-neutral-600">
            Cart
            {itemCount > 0 && (
              <span className="ml-1 rounded-full bg-neutral-900 px-1.5 py-0.5 text-xs text-white">
                {itemCount}
              </span>
            )}
          </Link>
        </nav>
      </div>
    </header>
  );
}
