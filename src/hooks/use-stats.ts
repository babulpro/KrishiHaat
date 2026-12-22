import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api";
import { statsKeys } from "@/lib/query-keys";
import type { AdminStats, OperatorStats } from "@/lib/types";

export function useOperatorStats() {
  return useQuery({
    queryKey: statsKeys.operator(),
    queryFn: () => apiGet<OperatorStats>("/api/operator/stats"),
    staleTime: 30_000,
  });
}

export function useAdminStats() {
  return useQuery({
    queryKey: statsKeys.admin(),
    queryFn: () => apiGet<AdminStats>("/api/admin/stats"),
    staleTime: 30_000,
  });
}
