import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { productInputSchema } from "@/lib/validation/product";
import { nairaToKobo } from "@/lib/currency";

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteParams) {
  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: true, images: { orderBy: { position: "asc" } } },
  });
  if (!product) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ product });
}

export async function PUT(request: Request, { params }: RouteParams) {
  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = productInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;

  const slugOwner = await prisma.product.findUnique({ where: { slug: data.slug } });
  if (slugOwner && slugOwner.id !== id) {
    return NextResponse.json({ error: "A product with this slug already exists" }, { status: 409 });
  }

  const product = await prisma.$transaction(async (tx) => {
    await tx.productImage.deleteMany({ where: { productId: id } });
    return tx.product.update({
      where: { id },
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
  });

  return NextResponse.json({ product });
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  const { id } = await params;

  try {
    await prisma.product.delete({ where: { id } });
  } catch {
    return NextResponse.json(
      {
        error:
          "This product can't be deleted because it has existing orders or quote requests. Set it to Draft instead to hide it from the storefront.",
      },
      { status: 409 }
    );
  }

  return NextResponse.json({ ok: true });
}
