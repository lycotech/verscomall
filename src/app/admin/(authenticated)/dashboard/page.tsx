import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function AdminDashboardPage() {
  const [productCount, pendingOrders, paidOrders, openQuotes, lowStock] = await Promise.all([
    prisma.product.count(),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.order.count({ where: { status: "PAID" } }),
    prisma.quoteRequest.count({ where: { status: "NEW" } }),
    prisma.product.count({ where: { stock: { lte: 5 }, status: "ACTIVE" } }),
  ]);

  const stats = [
    { label: "Products", value: productCount, href: "/admin/products" },
    { label: "Pending orders", value: pendingOrders, href: "/admin/orders" },
    { label: "Paid orders", value: paidOrders, href: "/admin/orders" },
    { label: "New quote requests", value: openQuotes, href: "/admin/quotes" },
    { label: "Low stock (≤5)", value: lowStock, href: "/admin/products" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold">Dashboard</h1>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="rounded-lg border border-neutral-200 bg-white p-4 transition hover:shadow-sm"
          >
            <p className="text-2xl font-semibold">{stat.value}</p>
            <p className="text-sm text-neutral-500">{stat.label}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
