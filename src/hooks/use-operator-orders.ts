import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api";
import { operatorKeys } from "@/lib/query-keys";
import type { OperatorOrdersData, OrderPaymentStatus } from "@/lib/types";

export function useOperatorOrders(paymentStatus?: OrderPaymentStatus | "") {
  return useQuery({
    queryKey: operatorKeys.orders(paymentStatus),
    queryFn: () =>
      apiGet<OperatorOrdersData>("/api/operator/orders", {
        query: { paymentStatus: paymentStatus || undefined },
      }),
    placeholderData: keepPreviousData,
    staleTime: 15_000,
  });
}
