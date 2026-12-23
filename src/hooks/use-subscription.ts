import { useMutation, useQuery } from "@tanstack/react-query";
import { apiGet, apiPost } from "@/lib/api";
import type { SubscriptionPlan, SubscriptionStatusData } from "@/lib/types";

export function useSubscriptionStatus(options?: {
  refetchInterval?: number | false;
}) {
  return useQuery({
    queryKey: ["subscriptions", "status"],
    queryFn: () =>
      apiGet<SubscriptionStatusData>("/api/subscriptions/status"),
    staleTime: 15_000,
    refetchInterval: options?.refetchInterval,
  });
}

export function useStartSubscriptionCheckout() {
  return useMutation({
    mutationFn: (plan: SubscriptionPlan) =>
      apiPost<{ url: string; sessionId: string; plan: SubscriptionPlan }>(
        "/api/subscriptions/checkout",
        { plan },
      ),
  });
}
