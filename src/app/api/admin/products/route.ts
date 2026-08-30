import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { productInputSchema } from "@/lib/validation/product";
import { nairaToKobo } from "@/lib/currency";

export async function GET() {
  const products = await prisma.product.findMany({
    include: { category: true, images: { orderBy: { position: "asc" } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = productInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;

  const existing = await prisma.product.findUnique({ where: { slug: data.slug } });
  if (existing) {
    return NextResponse.json({ error: "A product with this slug already exists" }, { status: 409 });
  }

  const product = await prisma.product.create({
    data: {
      name: data.name,
      slug: data.slug,
      description: data.description,
      price: data.priceNaira == null ? null : nairaToKobo(data.priceNaira),
      stock: data.stock,
      status: data.status,
      paymentEnabled: data.paymentEnabled,
      categoryId: data.categoryId,
      images: {
        create: data.imageUrls.map((url, position) => ({ url, position })),
      },
    },
    include: { category: true, images: true },
  });

  return NextResponse.json({ product }, { status: 201 });
}
