import Link from "next/link";
import { formatKobo } from "@/lib/currency";

interface ProductCardProps {
  slug: string;
  name: string;
  imageUrl: string | null;
  paymentEnabled: boolean;
  price: number | null;
}

export function ProductCard({ slug, name, imageUrl, paymentEnabled, price }: ProductCardProps) {
  return (
    <Link
      href={`/products/${slug}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white transition hover:shadow-md"
    >
      <div className="relative aspect-square w-full bg-neutral-100">
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- product images come from arbitrary admin-supplied URLs
          <img
            src={imageUrl}
            alt={name}
            className="absolute inset-0 h-full w-full object-cover transition group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-neutral-400">No image</div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <h3 className="text-sm font-medium text-neutral-900">{name}</h3>
        {paymentEnabled && price != null ? (
          <p className="text-sm font-semibold text-neutral-900">{formatKobo(price)}</p>
        ) : (
          <p className="text-sm font-medium text-amber-700">Request a quote</p>
        )}
      </div>
    </Link>
  );
}
