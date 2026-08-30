import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { AdminLogoutButton } from "@/components/admin/AdminLogoutButton";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  return (
    <div className="flex min-h-screen bg-neutral-50">
      <aside className="w-56 shrink-0 border-r border-neutral-200 bg-white">
        <div className="p-4 text-lg font-semibold">Verscomall Admin</div>
        <nav className="flex flex-col gap-1 px-2 text-sm">
          <Link href="/admin/dashboard" className="rounded-md px-3 py-2 hover:bg-neutral-100">
            Dashboard
          </Link>
          <Link href="/admin/products" className="rounded-md px-3 py-2 hover:bg-neutral-100">
            Products
          </Link>
          <Link href="/admin/categories" className="rounded-md px-3 py-2 hover:bg-neutral-100">
            Categories
          </Link>
          <Link href="/admin/orders" className="rounded-md px-3 py-2 hover:bg-neutral-100">
            Orders
          </Link>
          <Link href="/admin/quotes" className="rounded-md px-3 py-2 hover:bg-neutral-100">
            Quote requests
          </Link>
        </nav>
        <div className="mt-auto p-4">
          <AdminLogoutButton />
        </div>
      </aside>
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
