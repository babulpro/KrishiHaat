"use client";

import { useState } from "react";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { Select } from "@/components/ui/select";
import { useAdminBatches } from "@/hooks/use-admin";
import { BATCH_STATUSES, statusLabel } from "@/lib/constants";
import { formatDate, formatMoney, formatQuantity } from "@/lib/utils";
import type { BatchStatus } from "@/lib/types";

const statusTone: Record<string, string> = {
  open: "bg-emerald-50 text-emerald-700",
  dispatched: "bg-blue-50 text-blue-700",
  delivered: "bg-teal-50 text-teal-700",
  cancelled: "bg-rose-50 text-rose-700",
};

export default function AdminBatchesPage() {
  const [status, setStatus] = useState<BatchStatus | "">("");
  const { data, isLoading, isError } = useAdminBatches(status);
  const batches = data?.batches ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Batches</h1>
          <p className="mt-1 text-sm text-muted">Monitor harvest batches across all operators.</p>
        </div>
        <div className="w-full sm:w-52">
          <Select value={status} onChange={(e) => setStatus(e.target.value as BatchStatus | "")}>
            <option value="">All statuses</option>
            {BATCH_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-2xl" />)}</div>
      ) : isError ? (
        <EmptyState title="Could not load batches" description="Please try again in a moment." />
      ) : batches.length === 0 ? (
        <EmptyState title="No batches found" description="No batches match the selected status." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-border bg-background text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3">Batch</th>
                <th className="px-4 py-3">Operator</th>
                <th className="px-4 py-3">Harvest</th>
                <th className="px-4 py-3">Quantity</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {batches.map((b) => (
                <tr key={b._id} className="border-b border-border align-top last:border-0">
                  <td className="px-4 py-3">
                    <p className="font-medium text-foreground">{b.title}</p>
                    <p className="text-xs text-muted">{b.cropName}{b.category ? ` • ${b.category}` : ""}</p>
                    <p className="text-xs text-muted">{b.district ?? b.location?.district ?? "—"}</p>
                  </td>
                  <td className="px-4 py-3 text-muted">
                    <p>{b.farmName || b.operatorName || "—"}</p>
                    <p className="text-xs">{b.operatorEmail || "—"}</p>
                  </td>
                  <td className="px-4 py-3 text-muted">{formatDate(b.harvestDate)}</td>
                  <td className="px-4 py-3 text-muted">
                    <p>{formatQuantity(b.availableKg)} available</p>
                    <p className="text-xs">of {formatQuantity(b.totalKg)}</p>
                  </td>
                  <td className="px-4 py-3 text-foreground">{formatMoney(b.pricePerKg)}/kg</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusTone[b.status] ?? "bg-slate-100 text-slate-700"}`}>
                      {statusLabel(b.status)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
