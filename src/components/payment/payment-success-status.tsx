"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/components/providers/auth-provider";
import { apiGet } from "@/lib/api";
import { ORDER_PAYMENT_LABELS, statusLabel } from "@/lib/constants";
import type { Order, OrderListData } from "@/lib/types";

interface PaymentSuccessStatusProps {
  sessionId?: string;
  tranId?: string;
}

function findOrder(
  orders: Order[],
  { sessionId, tranId }: PaymentSuccessStatusProps,
) {
  return orders.find((order) => {
    if (sessionId) return order.stripeSessionId === sessionId;
    if (tranId) return order.tranId === tranId;
    return false;
  });
}

export function PaymentSuccessStatus({
  sessionId,
  tranId,
}: PaymentSuccessStatusProps) {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const reference = sessionId || tranId;

  const query = useQuery({
    queryKey: [
      "payment-success-order",
      user?.id ?? user?._id ?? "",
      reference ?? "",
    ],
    queryFn: () => apiGet<OrderListData>("/api/orders/my"),
    enabled: isAuthenticated && Boolean(reference),
    staleTime: 0,
    retry: 1,
    refetchInterval: (q) => {
      const order = findOrder(q.state.data?.orders ?? [], {
        sessionId,
        tranId,
      });
      return order?.status === "confirmed" && order.paymentStatus === "paid"
        ? false
        : 5000;
    },
  });

  if (!reference) return null;

  if (authLoading) {
    return <p className="mt-5 text-sm text-muted">Checking your order status…</p>;
  }

  if (!isAuthenticated) {
    return (
      <p className="mt-5 text-sm text-muted">
        <Link
          href="/login?next=/payment/success"
          className="inline-flex min-h-11 items-center font-bold text-forest hover:underline"
        >
          Log in
        </Link>{" "}
        to see your order status.
      </p>
    );
  }

  if (query.isPending) {
    return <p className="mt-5 text-sm text-muted">Checking your order status…</p>;
  }

  if (query.isError) {
    return (
      <p className="mt-5 text-sm text-muted">
        Could not check your order status right now. Use “View my orders” below.
      </p>
    );
  }

  const order = findOrder(query.data?.orders ?? [], { sessionId, tranId });
  if (!order) {
    return (
      <p className="mt-5 text-sm text-muted">
        Your order isn’t listed yet. Confirmation may take a moment — checking
        again…
      </p>
    );
  }

  const confirmed =
    order.status === "confirmed" && order.paymentStatus === "paid";

  return (
    <div
      className="mt-5 rounded-xl bg-background px-4 py-3 text-sm"
      aria-live="polite"
    >
      <p
        className={
          confirmed
            ? "font-bold text-emerald-700"
            : "font-bold text-amber-700"
        }
      >
        {confirmed
          ? "Order confirmed"
          : "Payment received — awaiting confirmation"}
      </p>
      <p className="mt-1 text-xs text-muted">
        {order.tranId ? `Order ${order.tranId} • ` : ""}
        Status: {statusLabel(order.status)} • Payment:{" "}
        {ORDER_PAYMENT_LABELS[order.paymentStatus] ?? statusLabel(order.paymentStatus)}
      </p>
    </div>
  );
}
