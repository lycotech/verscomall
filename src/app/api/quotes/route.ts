import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { quoteRequestInputSchema } from "@/lib/validation/quote";
import { sendEmail, getAdminNotificationEmail } from "@/lib/email";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = quoteRequestInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;

  const product = await prisma.product.findUnique({ where: { id: data.productId } });
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const quote = await prisma.quoteRequest.create({
    data: {
      productId: data.productId,
      name: data.name,
      email: data.email,
      phone: data.phone,
      quantity: data.quantity ?? null,
      message: data.message ?? null,
    },
  });

  await Promise.all([
    sendEmail(
      data.email,
      `We received your quote request for ${product.name}`,
      `<p>Hi ${data.name},</p><p>Thanks for your interest in <strong>${product.name}</strong>. We'll get back to you shortly with pricing.</p>`
    ),
    sendEmail(
      getAdminNotificationEmail(),
      `New quote request: ${product.name}`,
      `<p>${data.name} (${data.email}, ${data.phone}) requested a quote for <strong>${product.name}</strong>.</p><p>Quantity: ${data.quantity ?? "N/A"}</p><p>Message: ${data.message ?? "N/A"}</p>`
    ),
  ]);

  return NextResponse.json({ quote }, { status: 201 });
}
