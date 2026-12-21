"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { useBatchOrders } from "@/hooks/use-operator-batches";
import { formatDate, formatMoney, formatQuantity } from "@/lib/utils";

export default function BatchOrdersPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, isError } = useBatchOrders(id);

  if (isLoading) return <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-2xl" />)}</div>;
  if (isError || !data) return <EmptyState title="Could not load batch orders" description="You may not own this batch, or it was not found." action={<Link href="/dashboard/operator/batches" className="text-sm font-bold text-forest hover:underline">Back to my batches</Link>} />;

  const { batch, orders, summary } = data;

  return (
    <div className="space-y-5">
      <div>
        <Link href="/dashboard/operator/batches" className="text-sm font-semibold text-forest hover:underline">← Back to my batches</Link>
        <h1 className="mt-3 text-2xl font-bold text-foreground">{batch.title}</h1>
        <p className="mt-1 text-sm text-muted">{batch.cropName} • {batch.district ?? batch.location?.district ?? "—"} • {batch.status}</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Orders" value={String(summary.totalOrders ?? 0)} />
        <Stat label="Sold" value={formatQuantity(summary.totalKgSold ?? 0)} />
        <Stat label="Kg left" value={formatQuantity(summary.kgLeft ?? 0)} />
        <Stat label="Paid revenue" value={formatMoney(summary.paidRevenue ?? 0)} />
      </div>

      {orders.length === 0 ? (
        <EmptyState title="No orders for this batch yet" description="Orders will appear here after buyers pre-order." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-sm">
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
                  <td className="px-4 py-3 capitalize text-muted">{o.status}</td>
                  <td className="px-4 py-3 capitalize text-muted">{o.paymentStatus.replace("_", " ")}</td>
                  <td className="px-4 py-3 text-muted">{formatDate(o.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
      <p className="text-xs font-bold uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-2 text-xl font-bold text-foreground">{value}</p>
    </div>
  );
}
