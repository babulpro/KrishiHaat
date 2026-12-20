import { useQuery } from "@tanstack/react-query";
import { apiGet, type QueryValue } from "@/lib/api";
import { HOME_BATCH_LIMIT } from "@/lib/constants";
import { batchKeys } from "@/lib/query-keys";
import type { BatchListData, BatchQuery } from "@/lib/types";

export function useBatches(
  query: BatchQuery,
  options?: {
    enabled?: boolean;
    staleTime?: number;
  },
) {
  return useQuery({
    queryKey: batchKeys.list(query),
    queryFn: () =>
      apiGet<BatchListData>("/api/batches", {
        query: query as unknown as Record<string, QueryValue>,
        auth: false,
      }),
    enabled: options?.enabled ?? true,
    staleTime: options?.staleTime ?? 30_000,
  });
}

export function useLatestBatches() {
  return useBatches(
    {
      sort: "harvest-soonest",
      page: 1,
      limit: HOME_BATCH_LIMIT,
    },
    { staleTime: 60_000 },
  );
}
