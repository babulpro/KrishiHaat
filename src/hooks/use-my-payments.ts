import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api";
import type { PaymentListData, PaymentRecordStatus } from "@/lib/types";

export function useMyPayments(status?: PaymentRecordStatus | "") {
  return useQuery({
    queryKey: ["payments", "my", { status: status || "" }],
    queryFn: () =>
      apiGet<PaymentListData>("/api/payments/my", {
        query: { status: status || undefined },
      }),
    staleTime: 20_000,
  });
}
