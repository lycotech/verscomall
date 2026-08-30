import { prisma } from "@/lib/prisma";
import { sendEmail, getAdminNotificationEmail } from "@/lib/email";
import { formatKobo } from "@/lib/currency";

export async function markOrderPaid(providerReference: string, webhookPayload: unknown): Promise<void> {
  const order = await prisma.order.findUnique({
    where: { providerReference },
    include: { items: { include: { product: true } } },
  });

  if (!order || order.status === "PAID") {
    return; // unknown reference, or already processed (idempotent)
  }

  await prisma.$transaction([
    prisma.order.update({
      where: { id: order.id },
      data: { status: "PAID", webhookPayload: webhookPayload as object },
    }),
    ...order.items.map((item) =>
      prisma.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      })
    ),
  ]);

  const itemsHtml = order.items
    .map((item) => `<li>${item.product.name} x ${item.quantity} — ${formatKobo(item.unitPrice * item.quantity)}</li>`)
    .join("");

  await Promise.all([
    sendEmail(
      order.email,
      `Order confirmed: ${order.orderNumber}`,
      `<p>Hi ${order.customerName},</p><p>Your payment was successful. Here's your order summary:</p><ul>${itemsHtml}</ul><p>Total: ${formatKobo(order.totalAmount)}</p>`
    ),
    sendEmail(
      getAdminNotificationEmail(),
      `New paid order: ${order.orderNumber}`,
      `<p>${order.customerName} (${order.email}, ${order.phone}) paid for order ${order.orderNumber}.</p><ul>${itemsHtml}</ul><p>Total: ${formatKobo(order.totalAmount)}</p><p>Ship to: ${order.shippingAddress}</p>`
    ),
  ]);
}

export async function markOrderFailed(providerReference: string, webhookPayload: unknown): Promise<void> {
  const order = await prisma.order.findUnique({ where: { providerReference } });
  if (!order || order.status === "PAID") {
    return;
  }
  await prisma.order.update({
    where: { id: order.id },
    data: { status: "FAILED", webhookPayload: webhookPayload as object },
  });
}
