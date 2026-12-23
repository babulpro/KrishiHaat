import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiDelete, apiGet, apiPatch } from "@/lib/api";
import { adminKeys, batchKeys, statsKeys } from "@/lib/query-keys";
import type {
  AdminBatchesData,
  AdminPaymentsData,
  AdminUsersData,
  BatchStatus,
  PaymentRecordStatus,
  Role,
  User,
} from "@/lib/types";

export function useAdminUsers(role?: Role | "") {
  return useQuery({
    queryKey: adminKeys.users(role),
    queryFn: async () => {
      const data = await apiGet<AdminUsersData | { users?: User[] } | User[]>(
        "/api/admin/users",
        { query: { role: role || undefined } },
      );
      if (Array.isArray(data)) return { users: data } as AdminUsersData;
      return { users: data.users ?? [] } as AdminUsersData;
    },
    staleTime: 20_000,
  });
}

export function useVerifyOperator() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isVerified }: { id: string; isVerified: boolean }) =>
      apiPatch<{ user?: User }>(`/api/admin/users/${id}/verify`, { isVerified }),
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.usersRoot() }),
  });
}

export function useUpdateUserRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, role }: { id: string; role: Role }) =>
      apiPatch<{ user?: User }>(`/api/admin/users/${id}/role`, { role }),
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: adminKeys.usersRoot() });
      void qc.invalidateQueries({ queryKey: statsKeys.admin() });
    },
  });
}

export interface DeleteUserResult {
  user?: {
    id: string;
    name: string;
    email: string;
    role: Role;
  };
  deleted?: {
    batches: number;
    orders: number;
    payments: number;
    sessions?: number;
    accounts?: number;
  };
}

export function useDeleteAdminUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiDelete<DeleteUserResult>(`/api/admin/users/${id}`),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: adminKeys.usersRoot() });
      void qc.invalidateQueries({ queryKey: ["admin", "batches"] });
      void qc.invalidateQueries({ queryKey: ["admin", "payments"] });
      void qc.invalidateQueries({ queryKey: statsKeys.admin() });
      void qc.invalidateQueries({ queryKey: batchKeys.all });
    },
  });
}

export function useAdminBatches(status?: BatchStatus | "") {
  return useQuery({
    queryKey: adminKeys.batches(status),
    queryFn: () =>
      apiGet<AdminBatchesData>("/api/admin/batches", {
        query: { status: status || undefined },
      }),
    staleTime: 20_000,
  });
}

export function useAdminPayments(status?: PaymentRecordStatus | "") {
  return useQuery({
    queryKey: adminKeys.payments(status),
    queryFn: () =>
      apiGet<AdminPaymentsData>("/api/admin/payments", {
        query: { status: status || undefined },
      }),
    staleTime: 20_000,
  });
}
