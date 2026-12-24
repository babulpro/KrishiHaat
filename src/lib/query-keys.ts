import { HOME_BATCH_LIMIT } from "@/lib/constants";
import type {
  BatchQuery,
  BatchStatus,
  CropCategory,
  PaymentRecordStatus,
  Role,
} from "@/lib/types";

export const batchKeys = {
  all: ["batches"] as const,
  list: (query: BatchQuery) => ["batches", "list", query] as const,
  latest: [
    "batches",
    "list",
    {
      sort: "harvest-soonest",
      page: 1,
      limit: HOME_BATCH_LIMIT,
    },
  ] as const,
};

export const cropKeys = {
  all: ["crops"] as const,
  list: (query?: { category?: CropCategory | ""; isActive?: boolean }) =>
    ["crops", "list", query ?? {}] as const,
};

export const adminKeys = {
  usersRoot: () => ["admin", "users"] as const,
  users: (role?: Role | "") => ["admin", "users", { role: role || "" }] as const,
  batches: (status?: BatchStatus | "") =>
    ["admin", "batches", { status: status || "" }] as const,
  payments: (status?: PaymentRecordStatus | "") =>
    ["admin", "payments", { status: status || "" }] as const,
};

export const statsKeys = {
  operator: () => ["stats", "operator"] as const,
  admin: () => ["stats", "admin"] as const,
};

export const operatorKeys = {
  orders: (paymentStatus?: string) =>
    ["operator", "orders", { paymentStatus: paymentStatus || "" }] as const,
};

export const userKeys = {
  me: () => ["users", "me"] as const,
};
