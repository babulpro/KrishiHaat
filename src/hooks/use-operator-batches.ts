import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api";
import type { Batch, BatchOrdersData } from "@/lib/types";

export function useMyBatches() {
  return useQuery({
    queryKey: ["batches", "my"],
    queryFn: () => apiGet<{ batches: Batch[] }>("/api/batches/my"),
    staleTime: 20_000,
  });
}

export function useBatchOrders(id?: string) {
  return useQuery({
    queryKey: ["batches", "orders", id],
    queryFn: () => apiGet<BatchOrdersData>(`/api/batches/${id}/orders`),
    enabled: !!id,
    staleTime: 15_000,
  });
}
