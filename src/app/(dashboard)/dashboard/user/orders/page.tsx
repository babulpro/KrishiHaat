"use client";

import { useState } from "react";
import Link from "next/link";
import { CreditCard } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { Select } from "@/components/ui/select";
import { useMyOrders, usePayMyOrder } from "@/hooks/use-my-orders";
import {
  ORDER_PAYMENT_LABELS,
  statusLabel,
} from "@/lib/constants";
import { formatDate, formatMoney, formatQuantity } from "@/lib/utils";
import type { Order, OrderStatus } from "@/lib/types";

const STATUSES: OrderStatus[] = ["pending", "confirmed", "dispatched", "delivered", "failed", "cancelled"];

const statusTone: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700",
  confirmed: "bg-emerald-50 text-emerald-700",
  dispatched: "bg-sky-50 text-sky-700",
  delivered: "bg-emerald-100 text-emerald-800",
  failed: "bg-rose-50 text-rose-700",
  cancelled: "bg-slate-100 text-slate-700",
};

function canPayOrder(order: Order) {
  return (
    order.paymentStatus === "unpaid" &&
    (order.status === "pending" || order.status === "failed")
  );
}

export default function MyOrdersPage() {
  const [status, setStatus] = useState<OrderStatus | "">("");
  const [payingId, setPayingId] = useState<string | null>(null);
  const { data, isLoading, isError } = useMyOrders(status);
  const payMutation = usePayMyOrder();
  const orders = data?.orders ?? [];

  const handlePay = async (order: Order) => {
    if (payingId) return;
    setPayingId(order._id);

    try {
      const data = await payMutation.mutateAsync(order._id);
      if (!data?.checkoutUrl) {
        throw new Error("Could not start secure payment. Please try again.");
      }
      toast.success("Redirecting to secure payment...");
      window.location.assign(data.checkoutUrl);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not start payment. Please try again.",
      );
      setPayingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground sm:text-2xl">My Orders</h1>
          <p className="mt-1 text-sm text-muted">Track your harvest pre-orders and delivery status.</p>
        </div>
        <div className="w-full sm:w-52">
          <Select value={status} onChange={(e) => setStatus(e.target.value as OrderStatus | "")}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 w-full rounded-2xl" />)}</div>
      ) : isError ? (
        <EmptyState title="Could not load orders" description="Please try again in a moment." />
      ) : orders.length === 0 ? (
        <EmptyState
          title="No orders yet"
          description="When you pre-order a harvest batch, it will appear here."
          action={<Link href="/batches" className="text-sm font-bold text-forest hover:underline">Browse batches</Link>}
        />
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <div key={o._id} className="rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="break-words font-bold text-foreground">{o.batchTitle || o.cropName || "Harvest order"}</p>
                    <p className="mt-1 break-words text-sm text-muted">
                      {o.cropName ? `${o.cropName} • ` : ""}{formatQuantity(o.quantityKg)} • {formatMoney(o.totalAmount)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusTone[o.status] ?? "bg-slate-100 text-slate-700"}`}>{statusLabel(o.status)}</span>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${o.paymentStatus === "paid" ? "bg-emerald-50 text-emerald-700" : o.paymentStatus === "refund_pending" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-700"}`}>
                      Payment: {ORDER_PAYMENT_LABELS[o.paymentStatus] ?? statusLabel(o.paymentStatus)}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col gap-3 border-t border-border pt-3 sm:flex-row sm:items-end sm:justify-between">
                  <div className="space-y-1 text-xs text-muted">
                    <p className="break-words">
                      Placed {formatDate(o.createdAt)}{o.harvestDate ? ` • Harvest ${formatDate(o.harvestDate)}` : ""}
                    </p>
                    {o.unitPrice !== undefined ? (
                      <p>Unit price: {formatMoney(o.unitPrice)}/kg</p>
                    ) : null}
                    {o.address ? (
                      <p className="break-words">Delivery: {o.address}</p>
                    ) : null}
                  </div>
                  {canPayOrder(o) ? (
                    <Button
                      type="button"
                      size="sm"
                      className="w-full shrink-0 sm:w-auto"
                      loading={payingId === o._id}
                      disabled={Boolean(payingId)}
                      onClick={() => handlePay(o)}
                    >
                      <CreditCard className="h-4 w-4" />
                      Pay {formatMoney(o.totalAmount)} now
                    </Button>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
