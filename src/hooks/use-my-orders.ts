import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api";
import type { OrderListData, OrderStatus } from "@/lib/types";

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
