"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/store/cart";

interface AddToCartButtonProps {
  productId: string;
  name: string;
  slug: string;
  price: number;
  imageUrl: string | null;
  stock: number;
}

export function AddToCartButton({ productId, name, slug, price, imageUrl, stock }: AddToCartButtonProps) {
  const addItem = useCartStore((state) => state.addItem);
  const router = useRouter();
  const [added, setAdded] = useState(false);

  if (stock <= 0) {
    return (
      <button
        disabled
        className="w-full cursor-not-allowed rounded-md bg-neutral-200 px-4 py-2.5 text-sm font-medium text-neutral-500"
      >
        Out of stock
      </button>
    );
  }

  return (
    <div className="flex gap-2">
      <button
        onClick={() => {
          addItem({ productId, name, slug, price, imageUrl, maxStock: stock });
          setAdded(true);
        }}
        className="flex-1 rounded-md bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-700"
      >
        {added ? "Added" : "Add to cart"}
      </button>
      <button
        onClick={() => {
          addItem({ productId, name, slug, price, imageUrl, maxStock: stock });
          router.push("/cart");
        }}
        className="flex-1 rounded-md border border-neutral-900 px-4 py-2.5 text-sm font-medium text-neutral-900 transition hover:bg-neutral-100"
      >
        Buy now
      </button>
    </div>
  );
}
