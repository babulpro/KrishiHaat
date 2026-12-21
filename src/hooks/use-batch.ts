import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api";
import type { Batch } from "@/lib/types";

export function useBatch(id?: string) {
  return useQuery({
    queryKey: ["batches", "detail", id],
    queryFn: () =>
      apiGet<{ batch: Batch }>(`/api/batches/${id}`, { auth: false }).then(
        (res) => res.batch,
      ),
    enabled: !!id,
    staleTime: 30_000,
  });
}
