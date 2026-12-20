import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api";
import { cropKeys } from "@/lib/query-keys";
import type { Crop, CropCategory, CropListData } from "@/lib/types";

export type CropListQuery = {
  category?: CropCategory | "";
  isActive?: boolean;
};

export function useCrops(query?: CropListQuery) {
  return useQuery({
    queryKey: cropKeys.list(query),
    queryFn: () =>
      apiGet<CropListData>("/api/crops", {
        auth: false,
        query: {
          category: query?.category || undefined,
          isActive:
            typeof query?.isActive === "boolean" ? query.isActive : undefined,
        },
      }),
    staleTime: 60_000,
  });
}

export function useCreateCrop() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (
      payload: Partial<Crop> & { name: string; category: CropCategory },
    ) => apiPost<{ crop: Crop }>("/api/crops", payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: cropKeys.all }),
  });
}

export function useUpdateCrop() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<Crop> }) =>
      apiPatch<{ crop: Crop }>(`/api/crops/${id}`, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: cropKeys.all }),
  });
}

export function useDeleteCrop() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiDelete<{ crop: Crop }>(`/api/crops/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: cropKeys.all }),
  });
}
