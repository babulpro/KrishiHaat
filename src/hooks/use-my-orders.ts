import { useMutation, useQuery } from "@tanstack/react-query";
import { apiGet, apiPost } from "@/lib/api";
import type { Order, OrderListData, OrderStatus } from "@/lib/types";

export function useMyOrders(status?: OrderStatus | "") {
  return useQuery({
    queryKey: ["orders", "my", { status: status || "" }],
    queryFn: () =>
      apiGet<OrderListData>("/api/orders/my", {
        query: { status: status || undefined },
      }),
    staleTime: 20_000,
  });
}

export type PayOrderData = {
  order: Order;
  checkoutUrl: string;
  sessionId?: string;
};

export function usePayMyOrder() {
  return useMutation({
    mutationFn: (orderId: string) =>
      apiPost<PayOrderData>(
        `/api/orders/${encodeURIComponent(orderId)}/pay`,
        {},
      ),
  });
}
