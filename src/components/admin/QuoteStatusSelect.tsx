"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const STATUSES = ["NEW", "CONTACTED", "CLOSED"] as const;

export function QuoteStatusSelect({ quoteId, status }: { quoteId: string; status: string }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  return (
    <select
      value={status}
      disabled={saving}
      onChange={async (e) => {
        setSaving(true);
        await fetch(`/api/admin/quotes/${quoteId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: e.target.value }),
        });
        setSaving(false);
        router.refresh();
      }}
      className="rounded-md border border-neutral-300 px-2 py-1 text-xs"
    >
      {STATUSES.map((s) => (
        <option key={s} value={s}>
          {s}
        </option>
      ))}
    </select>
  );
}
