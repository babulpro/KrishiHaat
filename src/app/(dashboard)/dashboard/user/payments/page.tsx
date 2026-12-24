"use client";

import { useState } from "react";
import Link from "next/link";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { Select } from "@/components/ui/select";
import { useMyPayments } from "@/hooks/use-my-payments";
import { statusLabel } from "@/lib/constants";
import { formatDate, formatMoney } from "@/lib/utils";
import type { PaymentRecordStatus } from "@/lib/types";

const STATUSES: PaymentRecordStatus[] = ["INIT", "PAID", "FAILED", "CANCELLED", "REFUND_PENDING"];

const statusTone: Record<string, string> = {
  INIT: "bg-amber-50 text-amber-700",
  PAID: "bg-emerald-50 text-emerald-700",
  FAILED: "bg-rose-50 text-rose-700",
  CANCELLED: "bg-slate-100 text-slate-700",
  REFUND_PENDING: "bg-amber-50 text-amber-700",
};

export default function MyPaymentsPage() {
  const [status, setStatus] = useState<PaymentRecordStatus | "">("");
  const { data, isLoading, isError } = useMyPayments(status);
  const payments = data?.payments ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground sm:text-2xl">My Payments</h1>
          <p className="mt-1 text-sm text-muted">Your payment records for harvest pre-orders.</p>
        </div>
        <div className="w-full sm:w-52">
          <Select value={status} onChange={(e) => setStatus(e.target.value as PaymentRecordStatus | "")}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-2xl" />)}</div>
      ) : isError ? (
        <EmptyState title="Could not load payments" description="Please try again in a moment." />
      ) : payments.length === 0 ? (
        <EmptyState
          title="No payments yet"
          description="Payment records appear after you start a checkout."
          action={<Link href="/batches" className="text-sm font-bold text-forest hover:underline">Browse batches</Link>}
        />
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {payments.map((p) => (
              <div key={p._id} className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="break-all text-sm font-bold text-foreground">{p.tranId}</p>
                    <p className="mt-0.5 text-xs text-muted">{formatDate(p.createdAt)}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${statusTone[p.status] ?? "bg-slate-100 text-slate-700"}`}>
                    {statusLabel(p.status)}
                  </span>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2.5 text-xs">
                  <div className="min-w-0">
                    <dt className="font-semibold uppercase tracking-wide text-muted">Crop</dt>
                    <dd className="mt-0.5 break-words text-foreground">{p.cropName || "—"}</dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="font-semibold uppercase tracking-wide text-muted">Amount</dt>
                    <dd className="mt-0.5 font-bold text-foreground">{formatMoney(p.amount)}</dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>

          <div className="hidden overflow-x-auto rounded-2xl border border-border bg-surface shadow-sm md:block">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-border bg-background text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Transaction</th>
                  <th className="px-4 py-3">Crop</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p._id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3 text-muted">{formatDate(p.createdAt)}</td>
                    <td className="px-4 py-3 font-medium text-foreground">{p.tranId}</td>
                    <td className="px-4 py-3 text-muted">{p.cropName || "—"}</td>
                    <td className="px-4 py-3 text-foreground">{formatMoney(p.amount)}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusTone[p.status] ?? "bg-slate-100 text-slate-700"}`}>
                        {statusLabel(p.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
