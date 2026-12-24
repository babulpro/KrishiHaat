"use client";

import { useState } from "react";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { Select } from "@/components/ui/select";
import { useAdminPayments } from "@/hooks/use-admin";
import { PAYMENT_RECORD_STATUSES, statusLabel } from "@/lib/constants";
import { formatDate, formatMoney } from "@/lib/utils";
import type { PaymentRecord, PaymentRecordStatus } from "@/lib/types";

const statusTone: Record<string, string> = {
  INIT: "bg-amber-50 text-amber-700",
  PAID: "bg-emerald-50 text-emerald-700",
  FAILED: "bg-rose-50 text-rose-700",
  CANCELLED: "bg-slate-100 text-slate-700",
  REFUND_PENDING: "bg-purple-50 text-purple-700",
};

function isSubscription(payment: PaymentRecord) {
  return payment.type === "subscription";
}

function paymentTypeLabel(payment: PaymentRecord) {
  return isSubscription(payment) ? "Operator Premium" : "Harvest order";
}

function SummaryCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
      <p className="text-xs text-muted sm:text-sm">{label}</p>
      <p className="mt-1.5 break-words text-lg font-bold text-foreground sm:mt-2 sm:text-2xl">
        {value}
      </p>
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

export default function AdminPaymentsPage() {
  const [status, setStatus] = useState<PaymentRecordStatus | "">("");
  const { data, isLoading, isError } = useAdminPayments(status);
  const payments = data?.payments ?? [];
  const summary = data?.summary;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground sm:text-2xl">Payments</h1>
          <p className="mt-1 text-sm text-muted">
            Review harvest orders, operator Premium subscriptions, and total platform revenue.
          </p>
        </div>
        <div className="w-full sm:w-52">
          <Select value={status} onChange={(e) => setStatus(e.target.value as PaymentRecordStatus | "")}>
            <option value="">All statuses</option>
            {PAYMENT_RECORD_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
          </Select>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <SummaryCard
          label="Total paid revenue"
          value={formatMoney(summary?.totalPaidRevenue ?? 0)}
          hint={`${summary?.paidPaymentsCount ?? 0} paid payment${summary?.paidPaymentsCount === 1 ? "" : "s"}`}
        />
        <SummaryCard
          label="Order revenue"
          value={formatMoney(summary?.orderRevenue ?? 0)}
          hint={`${summary?.orderPaymentsCount ?? 0} harvest order payment${summary?.orderPaymentsCount === 1 ? "" : "s"}`}
        />
        <SummaryCard
          label="Subscription revenue"
          value={formatMoney(summary?.subscriptionRevenue ?? 0)}
          hint={`${summary?.subscriptionPaymentsCount ?? 0} operator Premium payment${summary?.subscriptionPaymentsCount === 1 ? "" : "s"}`}
        />
        <SummaryCard
          label="Paid payments"
          value={String(summary?.paidPaymentsCount ?? 0)}
          hint="Orders and subscriptions combined"
        />
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-28 w-full rounded-2xl" />)}</div>
      ) : isError ? (
        <EmptyState title="Could not load payments" description="Please try again in a moment." />
      ) : payments.length === 0 ? (
        <EmptyState title="No payments found" description="No payment records match the selected status." />
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {payments.map((p) => {
              const subscription = isSubscription(p);
              return (
                <div key={p._id} className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${subscription ? "bg-forest/10 text-forest" : "bg-sky-50 text-sky-700"}`}>
                          {paymentTypeLabel(p)}
                        </span>
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusTone[p.status] ?? "bg-slate-100 text-slate-700"}`}>
                          {statusLabel(p.status)}
                        </span>
                      </div>
                      <p className="mt-2 break-all text-sm font-bold text-foreground">{p.tranId}</p>
                      <p className="mt-0.5 text-xs text-muted">{formatDate(p.createdAt)}</p>
                    </div>
                    <p className="shrink-0 text-sm font-bold text-foreground">{formatMoney(p.amount)}</p>
                  </div>

                  <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2.5 text-xs">
                    {subscription ? (
                      <>
                        <div className="col-span-2 min-w-0">
                          <dt className="font-semibold uppercase tracking-wide text-muted">Operator</dt>
                          <dd className="mt-0.5 break-all text-foreground">{p.operatorEmail || "-"}</dd>
                        </div>
                        <div className="min-w-0">
                          <dt className="font-semibold uppercase tracking-wide text-muted">Plan</dt>
                          <dd className="mt-0.5 break-words text-foreground">{statusLabel(p.plan ?? "premium")}</dd>
                        </div>
                        <div className="min-w-0">
                          <dt className="font-semibold uppercase tracking-wide text-muted">Payment</dt>
                          <dd className="mt-0.5 break-words text-foreground">Subscription</dd>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="min-w-0">
                          <dt className="font-semibold uppercase tracking-wide text-muted">Crop</dt>
                          <dd className="mt-0.5 break-words text-foreground">{p.cropName || "-"}</dd>
                        </div>
                        <div className="min-w-0">
                          <dt className="font-semibold uppercase tracking-wide text-muted">Payment</dt>
                          <dd className="mt-0.5 break-words text-foreground">Harvest order</dd>
                        </div>
                        <div className="col-span-2 min-w-0">
                          <dt className="font-semibold uppercase tracking-wide text-muted">Buyer</dt>
                          <dd className="mt-0.5 break-all text-foreground">{p.buyerEmail || "-"}</dd>
                        </div>
                        <div className="col-span-2 min-w-0">
                          <dt className="font-semibold uppercase tracking-wide text-muted">Operator</dt>
                          <dd className="mt-0.5 break-all text-foreground">{p.operatorEmail || "-"}</dd>
                        </div>
                      </>
                    )}
                  </dl>
                </div>
              );
            })}
          </div>

          <div className="hidden overflow-x-auto rounded-2xl border border-border bg-surface shadow-sm md:block">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-border bg-background text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Transaction</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Details</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => {
                  const subscription = isSubscription(p);
                  return (
                    <tr key={p._id} className="border-b border-border align-top last:border-0">
                      <td className="px-4 py-3 text-muted">{formatDate(p.createdAt)}</td>
                      <td className="px-4 py-3">
                        <p className="break-all font-medium text-foreground">{p.tranId}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${subscription ? "bg-forest/10 text-forest" : "bg-sky-50 text-sky-700"}`}>
                          {paymentTypeLabel(p)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted">
                        {subscription ? (
                          <>
                            <p className="break-all text-foreground">{p.operatorEmail || "-"}</p>
                            <p className="text-xs">Plan: {statusLabel(p.plan ?? "premium")}</p>
                          </>
                        ) : (
                          <>
                            <p className="break-all">{p.buyerEmail || "-"}</p>
                            <p className="break-all text-xs">Operator: {p.operatorEmail || "-"}</p>
                            <p className="text-xs">Crop: {p.cropName || "-"}</p>
                          </>
                        )}
                      </td>
                      <td className="px-4 py-3 font-semibold text-foreground">{formatMoney(p.amount)}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusTone[p.status] ?? "bg-slate-100 text-slate-700"}`}>
                          {statusLabel(p.status)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
