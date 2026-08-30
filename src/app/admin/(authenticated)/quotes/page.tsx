import { prisma } from "@/lib/prisma";
import { QuoteStatusSelect } from "@/components/admin/QuoteStatusSelect";

export default async function AdminQuotesPage() {
  const quotes = await prisma.quoteRequest.findMany({
    include: { product: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold">Quote requests</h1>

      <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white">
        <table className="w-full text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50 text-left text-neutral-500">
            <tr>
              <th className="px-4 py-2 font-medium">Product</th>
              <th className="px-4 py-2 font-medium">Contact</th>
              <th className="px-4 py-2 font-medium">Qty</th>
              <th className="px-4 py-2 font-medium">Message</th>
              <th className="px-4 py-2 font-medium">Date</th>
              <th className="px-4 py-2 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {quotes.map((quote) => (
              <tr key={quote.id}>
                <td className="px-4 py-2 font-medium">{quote.product.name}</td>
                <td className="px-4 py-2">
                  {quote.name}
                  <div className="text-xs text-neutral-500">
                    {quote.email} · {quote.phone}
                  </div>
                </td>
                <td className="px-4 py-2">{quote.quantity ?? "—"}</td>
                <td className="max-w-xs truncate px-4 py-2 text-neutral-500">{quote.message ?? "—"}</td>
                <td className="px-4 py-2 text-neutral-500">{quote.createdAt.toLocaleDateString()}</td>
                <td className="px-4 py-2">
                  <QuoteStatusSelect quoteId={quote.id} status={quote.status} />
                </td>
              </tr>
            ))}
            {quotes.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-neutral-400">
                  No quote requests yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
