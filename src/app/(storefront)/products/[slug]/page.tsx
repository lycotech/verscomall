import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatKobo } from "@/lib/currency";
import { AddToCartButton } from "@/components/storefront/AddToCartButton";
import { QuoteRequestForm } from "@/components/storefront/QuoteRequestForm";

const getProduct = cache(async (slug: string) => {
  return prisma.product.findUnique({
    where: { slug, status: "ACTIVE" },
    include: { images: { orderBy: { position: "asc" } }, category: true },
  });
});

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) {
    return { title: "Product not found" };
  }

  const description = product.description.slice(0, 160);
  const imageUrl = product.images[0]?.url;

  return {
    title: product.name,
    description,
    openGraph: {
      title: product.name,
      description,
      images: imageUrl ? [{ url: imageUrl }] : undefined,
    },
  };
}

export default async function ProductDetailPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;

  const product = await getProduct(slug);

  if (!product) {
    notFound();
  }

  const primaryImage = product.images[0]?.url ?? null;

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
      <div className="aspect-square w-full overflow-hidden rounded-lg bg-neutral-100">
        {primaryImage ? (
          // eslint-disable-next-line @next/next/no-img-element -- arbitrary admin-supplied image URLs
          <img src={primaryImage} alt={product.name} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-neutral-400">No image</div>
        )}
      </div>

      <div className="flex flex-col gap-4">
        {product.category && (
          <span className="text-xs font-medium uppercase tracking-wide text-neutral-500">
            {product.category.name}
          </span>
        )}
        <h1 className="text-2xl font-semibold tracking-tight">{product.name}</h1>

        {product.paymentEnabled && product.price != null ? (
          <p className="text-xl font-semibold">{formatKobo(product.price)}</p>
        ) : (
          <p className="text-lg font-medium text-amber-700">Pricing available on request</p>
        )}

        <p className="whitespace-pre-line text-sm text-neutral-600">{product.description}</p>

        <div className="mt-2">
          {product.paymentEnabled && product.price != null ? (
            <AddToCartButton
              productId={product.id}
              name={product.name}
              slug={product.slug}
              price={product.price}
              imageUrl={primaryImage}
              stock={product.stock}
            />
          ) : (
            <QuoteRequestForm productId={product.id} />
          )}
        </div>
      </div>
    </div>
  );
}
