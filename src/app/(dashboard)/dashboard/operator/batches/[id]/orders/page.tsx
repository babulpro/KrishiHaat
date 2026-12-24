"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { useBatchOrders } from "@/hooks/use-operator-batches";
import {
  ORDER_PAYMENT_LABELS,
  PAYMENT_STATUS_BADGE_CLASSES,
  statusLabel,
} from "@/lib/constants";
import { cn, formatDate, formatMoney, formatQuantity } from "@/lib/utils";
import type { OrderPaymentStatus } from "@/lib/types";

export default function BatchOrdersPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, isError } = useBatchOrders(id);

  if (isLoading) return <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-2xl" />)}</div>;
  if (isError || !data) return <EmptyState title="Could not load batch orders" description="You may not own this batch, or it was not found." action={<Link href="/dashboard/operator/batches" className="text-sm font-bold text-forest hover:underline">Back to my batches</Link>} />;

  const { batch, orders, summary } = data;

  return (
    <div className="space-y-5">
      <div>
        <Link href="/dashboard/operator/batches" className="inline-flex min-h-11 items-center text-sm font-semibold text-forest hover:underline">← Back to my batches</Link>
        <h1 className="mt-3 break-words text-xl font-bold text-foreground sm:text-2xl">{batch.title}</h1>
        <p className="mt-1 break-words text-sm text-muted">{batch.cropName} • {batch.district ?? batch.location?.district ?? "—"} • {statusLabel(batch.status)}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Stat label="Orders" value={String(summary.totalOrders ?? 0)} />
        <Stat label="Sold" value={formatQuantity(summary.totalKgSold ?? 0)} />
        <Stat label="Kg left" value={formatQuantity(summary.kgLeft ?? 0)} />
        <Stat label="Paid revenue" value={formatMoney(summary.paidRevenue ?? 0)} />
      </div>

      {orders.length === 0 ? (
        <EmptyState title="No orders for this batch yet" description="Orders will appear here after buyers pre-order." />
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {orders.map((o) => (
              <div key={o._id} className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="break-words text-sm font-bold text-foreground">{o.buyerName || o.buyerEmail || "Buyer"}</p>
                    <p className="mt-0.5 break-all text-xs text-muted">{o.buyerPhone || o.buyerEmail || ""}</p>
                  </div>
                  <p className="shrink-0 text-sm font-bold text-forest">{formatMoney(o.totalAmount)}</p>
                </div>
                {o.address ? <p className="mt-2 break-words text-xs text-muted">{o.address}</p> : null}
                <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2.5 text-xs">
                  <div className="min-w-0">
                    <dt className="font-semibold uppercase tracking-wide text-muted">Quantity</dt>
                    <dd className="mt-0.5 text-foreground">{formatQuantity(o.quantityKg)}</dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="font-semibold uppercase tracking-wide text-muted">Unit price</dt>
                    <dd className="mt-0.5 text-foreground">
                      {o.unitPrice !== undefined ? `${formatMoney(o.unitPrice)}/kg` : "—"}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="font-semibold uppercase tracking-wide text-muted">Order</dt>
                    <dd className="mt-0.5 text-foreground">{statusLabel(o.status)}</dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="font-semibold uppercase tracking-wide text-muted">Payment</dt>
                    <dd className="mt-1">
                      <PaymentBadge status={o.paymentStatus} />
                    </dd>
                  </div>
                  <div className="col-span-2 min-w-0">
                    <dt className="font-semibold uppercase tracking-wide text-muted">Date</dt>
                    <dd className="mt-0.5 text-foreground">{formatDate(o.createdAt)}</dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>

          <div className="hidden overflow-x-auto rounded-2xl border border-border bg-surface shadow-sm md:block">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-border bg-background text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3">Buyer</th>
                  <th className="px-4 py-3">Qty</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o._id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3">
                      <p className="font-medium text-foreground">{o.buyerName || o.buyerEmail || "Buyer"}</p>
                      <p className="text-xs text-muted">{o.buyerPhone || o.buyerEmail || ""}</p>
                      {o.address ? <p className="mt-1 max-w-xs text-xs text-muted">{o.address}</p> : null}
                    </td>
                    <td className="px-4 py-3 text-muted">{formatQuantity(o.quantityKg)}</td>
                    <td className="px-4 py-3 text-foreground">
                      <p>{formatMoney(o.totalAmount)}</p>
                      {o.unitPrice !== undefined ? <p className="text-xs text-muted">{formatMoney(o.unitPrice)}/kg</p> : null}
                    </td>
                    <td className="px-4 py-3 text-muted">{statusLabel(o.status)}</td>
                    <td className="px-4 py-3">
                      <PaymentBadge status={o.paymentStatus} />
                    </td>
                    <td className="px-4 py-3 text-muted">{formatDate(o.createdAt)}</td>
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

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-2xl border border-border bg-surface p-4 shadow-sm">
      <p className="text-[11px] font-bold uppercase tracking-wide text-muted sm:text-xs">{label}</p>
      <p className="mt-1.5 break-words text-base font-bold text-foreground sm:mt-2 sm:text-xl">{value}</p>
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
