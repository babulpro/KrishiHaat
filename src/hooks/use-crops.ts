import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api";
import type { CropListData } from "@/lib/types";

export function useCrops() {
  return useQuery({
    queryKey: ["crops"],
    queryFn: () => apiGet<CropListData>("/api/crops", { auth: false }),
    staleTime: 60_000,
  });
}
