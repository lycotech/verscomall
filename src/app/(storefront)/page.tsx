import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/storefront/ProductCard";

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const params = await searchParams;
  const categorySlug = typeof params.category === "string" ? params.category : undefined;

  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      where: {
        status: "ACTIVE",
        ...(categorySlug ? { category: { slug: categorySlug } } : {}),
      },
      include: { images: { orderBy: { position: "asc" }, take: 1 } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Shop</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Buy instantly, or request a quote on select items.
        </p>
      </div>

      {categories.length > 0 && (
        <div className="flex flex-wrap gap-2 text-sm">
          <Link
            href="/"
            className={`rounded-full border px-3 py-1 ${!categorySlug ? "border-neutral-900 bg-neutral-900 text-white" : "border-neutral-300 text-neutral-600"}`}
          >
            All
          </Link>
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/?category=${category.slug}`}
              className={`rounded-full border px-3 py-1 ${categorySlug === category.slug ? "border-neutral-900 bg-neutral-900 text-white" : "border-neutral-300 text-neutral-600"}`}
            >
              {category.name}
            </Link>
          ))}
        </div>
      )}

      {products.length === 0 ? (
        <p className="text-sm text-neutral-500">No products yet. Check back soon.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              slug={product.slug}
              name={product.name}
              imageUrl={product.images[0]?.url ?? null}
              paymentEnabled={product.paymentEnabled}
              price={product.price}
            />
          ))}
        </div>
      )}
    </div>
  );
}
