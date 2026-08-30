import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkoutInputSchema } from "@/lib/validation/checkout";
import { generateOrderNumber } from "@/lib/orderNumber";
import { koboToNaira } from "@/lib/currency";
import { env } from "@/lib/env";
import { initializePaystackTransaction } from "@/lib/payments/paystack";
import { initializeMonnifyTransaction } from "@/lib/payments/monnify";
import { logError } from "@/lib/logger";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = checkoutInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;
  const productIds = data.items.map((item) => item.productId);
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, status: "ACTIVE", paymentEnabled: true },
  });

  const productById = new Map(products.map((p) => [p.id, p]));

  for (const item of data.items) {
    const product = productById.get(item.productId);
    if (!product) {
      return NextResponse.json({ error: `Product ${item.productId} is not available for purchase` }, { status: 400 });
    }
    if (product.price == null) {
      return NextResponse.json({ error: `Product ${product.name} has no price set` }, { status: 400 });
    }
    if (product.stock < item.quantity) {
      return NextResponse.json({ error: `Insufficient stock for ${product.name}` }, { status: 400 });
    }
  }

  const totalAmount = data.items.reduce((sum, item) => {
    const product = productById.get(item.productId)!;
    return sum + product.price! * item.quantity;
  }, 0);

  const orderNumber = generateOrderNumber();
  const providerReference = orderNumber;

  const order = await prisma.order.create({
    data: {
      orderNumber,
      customerName: data.customerName,
      email: data.email,
      phone: data.phone,
      shippingAddress: data.shippingAddress,
      status: "PENDING",
      paymentProvider: data.provider,
      providerReference,
      totalAmount,
      items: {
        create: data.items.map((item) => {
          const product = productById.get(item.productId)!;
          return {
            productId: product.id,
            quantity: item.quantity,
            unitPrice: product.price!,
          };
        }),
      },
    },
  });

  const callbackUrl = `${env.APP_BASE_URL}/checkout/confirming?orderNumber=${orderNumber}`;

  try {
    if (data.provider === "PAYSTACK") {
      const result = await initializePaystackTransaction({
        email: data.email,
        amountKobo: totalAmount,
        reference: providerReference,
        callbackUrl,
      });
      return NextResponse.json({ redirectUrl: result.authorizationUrl, orderNumber });
    }

    const result = await initializeMonnifyTransaction({
      amountNaira: koboToNaira(totalAmount),
      customerName: data.customerName,
      customerEmail: data.email,
      paymentReference: providerReference,
      paymentDescription: `Order ${orderNumber}`,
      redirectUrl: callbackUrl,
    });
    return NextResponse.json({ redirectUrl: result.checkoutUrl, orderNumber });
  } catch (error) {
    logError("checkout", error, { orderNumber, provider: data.provider });
    await prisma.order.delete({ where: { id: order.id } }).catch(() => null);
    const message = error instanceof Error ? error.message : "Payment initialization failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
