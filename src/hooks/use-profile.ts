import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPatch } from "@/lib/api";
import { userKeys } from "@/lib/query-keys";
import type { User } from "@/lib/types";

export type ProfileUpdate = Partial<
  Pick<User, "name" | "image" | "phone" | "district" | "address" | "farmName">
>;

export function useProfile() {
  return useQuery({
    queryKey: userKeys.me(),
    queryFn: async () => {
      const data = await apiGet<{ user: User }>("/api/users/me");
      return data.user;
    },
    staleTime: 30_000,
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (payload: ProfileUpdate) => {
      const data = await apiPatch<{ user: User }, ProfileUpdate>(
        "/api/users/me",
        payload,
      );
      return data.user;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: userKeys.me() }),
  });
}
