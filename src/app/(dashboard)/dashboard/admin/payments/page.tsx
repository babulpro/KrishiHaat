"use client";

import { useState } from "react";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { Select } from "@/components/ui/select";
import { useAdminPayments } from "@/hooks/use-admin";
import { PAYMENT_RECORD_STATUSES, statusLabel } from "@/lib/constants";
import { formatDate, formatMoney } from "@/lib/utils";
import type { PaymentRecordStatus } from "@/lib/types";

const statusTone: Record<string, string> = {
  INIT: "bg-amber-50 text-amber-700",
  PAID: "bg-emerald-50 text-emerald-700",
  VALID: "bg-emerald-50 text-emerald-700",
  FAILED: "bg-rose-50 text-rose-700",
  CANCELLED: "bg-slate-100 text-slate-700",
  REFUND_PENDING: "bg-purple-50 text-purple-700",
};

export default function AdminPaymentsPage() {
  const [status, setStatus] = useState<PaymentRecordStatus | "">("");
  const { data, isLoading, isError } = useAdminPayments(status);
  const payments = data?.payments ?? [];
  const summary = data?.summary;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Payments</h1>
          <p className="mt-1 text-sm text-muted">Review Stripe payment records and paid revenue.</p>
        </div>
        <div className="w-full sm:w-52">
          <Select value={status} onChange={(e) => setStatus(e.target.value as PaymentRecordStatus | "")}>
            <option value="">All statuses</option>
            {PAYMENT_RECORD_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
          </Select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
          <p className="text-sm text-muted">Total paid revenue</p>
          <p className="mt-2 text-2xl font-bold text-foreground">{formatMoney(summary?.totalPaidRevenue ?? 0)}</p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
          <p className="text-sm text-muted">Paid payments</p>
          <p className="mt-2 text-2xl font-bold text-foreground">{summary?.paidPaymentsCount ?? 0}</p>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-2xl" />)}</div>
      ) : isError ? (
        <EmptyState title="Could not load payments" description="Please try again in a moment." />
      ) : payments.length === 0 ? (
        <EmptyState title="No payments found" description="No payment records match the selected status." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-border bg-background text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Transaction</th>
                <th className="px-4 py-3">Buyer / Operator</th>
                <th className="px-4 py-3">Crop</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p._id} className="border-b border-border align-top last:border-0">
                  <td className="px-4 py-3 text-muted">{formatDate(p.createdAt)}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-foreground">{p.tranId}</p>
                    {p.paymentMethod || p.cardType ? <p className="text-xs text-muted">{p.paymentMethod || p.cardType}</p> : null}
                  </td>
                  <td className="px-4 py-3 text-muted">
                    <p>{p.buyerEmail || "—"}</p>
                    <p className="text-xs">Operator: {p.operatorEmail || "—"}</p>
                  </td>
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
      )}
    </div>
  );
}
