import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatKobo } from "@/lib/currency";
import { OrderStatusSelect } from "@/components/admin/OrderStatusSelect";

export default async function AdminOrderDetailPage({ params }: PageProps<"/admin/orders/[id]">) {
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: { include: { product: true } } },
  });

  if (!order) {
    notFound();
  }

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Order {order.orderNumber}</h1>
        <OrderStatusSelect orderId={order.id} status={order.status} />
      </div>

      <div className="rounded-lg border border-neutral-200 bg-white p-4 text-sm">
        <p>
          <span className="font-medium">Customer:</span> {order.customerName} ({order.email}, {order.phone})
        </p>
        <p className="mt-1">
          <span className="font-medium">Shipping address:</span> {order.shippingAddress}
        </p>
        <p className="mt-1">
          <span className="font-medium">Payment provider:</span> {order.paymentProvider} (
          {order.providerReference})
        </p>
        <p className="mt-1">
          <span className="font-medium">Placed:</span> {order.createdAt.toLocaleString()}
        </p>
      </div>

      <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white">
        <table className="w-full text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50 text-left text-neutral-500">
            <tr>
              <th className="px-4 py-2 font-medium">Product</th>
              <th className="px-4 py-2 font-medium">Qty</th>
              <th className="px-4 py-2 font-medium">Unit price</th>
              <th className="px-4 py-2 font-medium">Subtotal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {order.items.map((item) => (
              <tr key={item.id}>
                <td className="px-4 py-2">{item.product.name}</td>
                <td className="px-4 py-2">{item.quantity}</td>
                <td className="px-4 py-2">{formatKobo(item.unitPrice)}</td>
                <td className="px-4 py-2">{formatKobo(item.unitPrice * item.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="text-right text-lg font-semibold">Total: {formatKobo(order.totalAmount)}</div>
    </div>
  );
}
