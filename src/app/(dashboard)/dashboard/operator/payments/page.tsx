"use client";

import { useState } from "react";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { useOperatorOrders } from "@/hooks/use-operator-orders";
import {
  ORDER_PAYMENT_LABELS,
  PAYMENT_STATUS_BADGE_CLASSES,
  statusLabel,
} from "@/lib/constants";
import { cn, formatDate, formatMoney, formatQuantity } from "@/lib/utils";
import type { OrderPaymentStatus } from "@/lib/types";

type PaymentFilter = OrderPaymentStatus | "";

const FILTERS: Array<{ value: PaymentFilter; label: string }> = [
  { value: "", label: "All orders" },
  { value: "paid", label: "Payment done" },
  { value: "unpaid", label: "Payment not done" },
  { value: "refund_pending", label: "Refund pending" },
];

const ORDER_STATUS_TONES: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  confirmed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  dispatched: "bg-sky-50 text-sky-700 ring-sky-200",
  delivered: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  failed: "bg-rose-50 text-rose-700 ring-rose-200",
  cancelled: "bg-slate-100 text-slate-700 ring-slate-200",
};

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

function PaymentBadge({ status }: { status: OrderPaymentStatus }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1",
        PAYMENT_STATUS_BADGE_CLASSES[status] ??
          "bg-slate-100 text-slate-700 ring-slate-200",
      )}
    >
      {ORDER_PAYMENT_LABELS[status] ?? statusLabel(status)}
    </span>
  );
}

function OrderStatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
        ORDER_STATUS_TONES[status] ??
          "bg-slate-100 text-slate-700 ring-slate-200",
      )}
    >
      {statusLabel(status)}
    </span>
  );
}

export default function OperatorPaymentsPage() {
  const [filter, setFilter] = useState<PaymentFilter>("");
  const { data, isLoading, isError, isFetching } = useOperatorOrders(filter);
  const orders = data?.orders ?? [];
  const summary = data?.summary;

  const countLabel = (value: PaymentFilter) => {
    switch (value) {
      case "paid":
        return summary?.paidOrdersCount ?? 0;
      case "unpaid":
        return summary?.unpaidOrdersCount ?? 0;
      case "refund_pending":
        return summary?.refundPendingOrdersCount ?? 0;
      default:
        return summary?.totalOrders ?? 0;
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-foreground sm:text-2xl">
          Payments &amp; orders
        </h1>
        <p className="mt-1 text-sm text-muted">
          See every order for your batches, which payments are done, and which
          are still waiting.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <SummaryCard
          label="Total orders"
          value={String(summary?.totalOrders ?? 0)}
          hint="All orders across your batches"
        />
        <SummaryCard
          label="Total revenue"
          value={formatMoney(summary?.paidRevenue ?? 0)}
          hint="From paid orders"
        />
        <SummaryCard
          label="Payment done"
          value={String(summary?.paidOrdersCount ?? 0)}
          hint={`${formatMoney(summary?.paidRevenue ?? 0)} received`}
        />
        <SummaryCard
          label="Payment not done"
          value={String(summary?.unpaidOrdersCount ?? 0)}
          hint={`${formatMoney(summary?.unpaidRevenue ?? 0)} awaiting payment`}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((item) => {
          const active = filter === item.value;
          return (
            <button
              key={item.value || "all"}
              type="button"
              onClick={() => setFilter(item.value)}
              className={cn(
                "inline-flex min-h-11 items-center gap-2 rounded-xl border px-3.5 text-sm font-semibold transition-colors sm:px-4",
                active
                  ? "border-forest bg-forest text-white"
                  : "border-border bg-surface text-foreground hover:bg-background",
              )}
            >
              <span>{item.label}</span>
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-xs font-bold",
                  active ? "bg-white/20 text-white" : "bg-background text-muted",
                )}
              >
                {countLabel(item.value)}
              </span>
            </button>
          );
        })}
      </div>

      {summary && summary.refundPendingOrdersCount > 0 ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <span className="font-semibold">
            {summary.refundPendingOrdersCount} order
            {summary.refundPendingOrdersCount === 1 ? "" : "s"}
          </span>{" "}
          with refund pending ({formatMoney(summary.refundPendingRevenue)}). Not
          counted as paid or unpaid revenue.
        </div>
      ) : null}

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <EmptyState
          title="Could not load your orders"
          description="Please try again in a moment."
        />
      ) : orders.length === 0 ? (
        <EmptyState
          title={
            filter === ""
              ? "No orders yet"
              : filter === "paid"
                ? "No paid orders yet"
                : filter === "unpaid"
                  ? "No unpaid orders"
                  : "No refund pending orders"
          }
          description={
            filter === ""
              ? "Orders from buyers will appear here with their payment status."
              : "No orders match this payment filter."
          }
        />
      ) : (
        <div className={cn("space-y-4", isFetching && "opacity-70")}>
          <div className="space-y-3 md:hidden">
            {orders.map((o) => (
              <div
                key={o._id}
                className="rounded-2xl border border-border bg-surface p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="break-words text-sm font-bold text-foreground">
                      {o.batchTitle || o.cropName || "Harvest order"}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {o.cropName || "-"}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-bold text-forest">
                    {formatMoney(o.totalAmount)}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <PaymentBadge status={o.paymentStatus} />
                  <OrderStatusBadge status={o.status} />
                </div>

                <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2.5 text-xs">
                  <div className="col-span-2 min-w-0">
                    <dt className="font-semibold uppercase tracking-wide text-muted">
                      Buyer
                    </dt>
                    <dd className="mt-0.5 break-words text-foreground">
                      {o.buyerName || o.buyerEmail || "Buyer"}
                    </dd>
                    <dd className="mt-0.5 break-all text-muted">
                      {[o.buyerPhone, o.buyerEmail].filter(Boolean).join(" · ")}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="font-semibold uppercase tracking-wide text-muted">
                      Quantity
                    </dt>
                    <dd className="mt-0.5 text-foreground">
                      {formatQuantity(o.quantityKg)}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="font-semibold uppercase tracking-wide text-muted">
                      Date
                    </dt>
                    <dd className="mt-0.5 text-foreground">
                      {formatDate(o.createdAt)}
                    </dd>
                  </div>
                  {o.address ? (
                    <div className="col-span-2 min-w-0">
                      <dt className="font-semibold uppercase tracking-wide text-muted">
                        Delivery
                      </dt>
                      <dd className="mt-0.5 break-words text-foreground">
                        {o.address}
                      </dd>
                    </div>
                  ) : null}
                </dl>
              </div>
            ))}
          </div>

          <div className="hidden overflow-x-auto rounded-2xl border border-border bg-surface shadow-sm md:block">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-border bg-background text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3">Batch / crop</th>
                  <th className="px-4 py-3">Buyer</th>
                  <th className="px-4 py-3">Qty</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Order status</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr
                    key={o._id}
                    className="border-b border-border align-top last:border-0"
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium text-foreground">
                        {o.batchTitle || o.cropName || "Harvest order"}
                      </p>
                      <p className="text-xs text-muted">{o.cropName || "-"}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-foreground">
                        {o.buyerName || o.buyerEmail || "Buyer"}
                      </p>
                      <p className="text-xs text-muted">
                        {[o.buyerPhone, o.buyerEmail].filter(Boolean).join(" · ")}
                      </p>
                      {o.address ? (
                        <p className="mt-1 max-w-xs text-xs text-muted">
                          {o.address}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {formatQuantity(o.quantityKg)}
                    </td>
                    <td className="px-4 py-3 font-semibold text-foreground">
                      {formatMoney(o.totalAmount)}
                    </td>
                    <td className="px-4 py-3">
                      <PaymentBadge status={o.paymentStatus} />
                    </td>
                    <td className="px-4 py-3">
                      <OrderStatusBadge status={o.status} />
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {formatDate(o.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
