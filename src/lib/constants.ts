import type {
  BatchSort,
  BatchStatus,
  OrderPaymentStatus,
  OrderStatus,
  PaymentRecordStatus,
  Role,
} from "@/lib/types";

export const CROP_CATEGORIES = [
  "Fruit",
  "Vegetable",
  "Rice & Grain",
  "Fish",
  "Honey & Dairy",
  "Spice",
] as const;

export const BATCH_STATUSES: BatchStatus[] = [
  "open",
  "dispatched",
  "delivered",
  "cancelled",
];

export const ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "dispatched",
  "delivered",
  "failed",
  "cancelled",
];

export const PAYMENT_RECORD_STATUSES: PaymentRecordStatus[] = [
  "INIT",
  "PAID",
  "FAILED",
  "CANCELLED",
  "REFUND_PENDING",
];

export const BATCH_SORT_OPTIONS: Array<{
  value: BatchSort;
  label: string;
}> = [
  { value: "harvest-soonest", label: "Harvest Date: Soonest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];

export const DASHBOARD_HOME: Record<Role, string> = {
  user: "/dashboard/user",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin",
};

export const ROLE_LABELS: Record<Role, string> = {
  user: "User",
  operator: "Operator",
  admin: "Admin",
};

export const DEFAULT_PAGE_SIZE = 9;
export const HOME_BATCH_LIMIT = 6;

export const STATUS_BADGE_CLASSES: Record<string, string> = {
  open: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  confirmed: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  paid: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  PAID: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  active: "bg-emerald-100 text-emerald-800 ring-emerald-200",

  pending: "bg-amber-100 text-amber-800 ring-amber-200",
  INIT: "bg-amber-100 text-amber-800 ring-amber-200",
  unpaid: "bg-amber-100 text-amber-800 ring-amber-200",

  dispatched: "bg-blue-100 text-blue-800 ring-blue-200",
  delivered: "bg-teal-100 text-teal-800 ring-teal-200",

  cancelled: "bg-rose-100 text-rose-800 ring-rose-200",
  failed: "bg-rose-100 text-rose-800 ring-rose-200",
  CANCELLED: "bg-rose-100 text-rose-800 ring-rose-200",
  FAILED: "bg-rose-100 text-rose-800 ring-rose-200",
  inactive: "bg-rose-100 text-rose-800 ring-rose-200",

  refund_pending: "bg-purple-100 text-purple-800 ring-purple-200",
  REFUND_PENDING: "bg-purple-100 text-purple-800 ring-purple-200",
};

export function statusLabel(value: string) {
  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export const ORDER_PAYMENT_LABELS: Record<OrderPaymentStatus, string> = {
  unpaid: "Unpaid",
  paid: "Paid",
  refund_pending: "Refund Pending",
};

export const PAYMENT_STATUS_BADGE_CLASSES: Record<
  OrderPaymentStatus,
  string
> = {
  paid: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  unpaid: "bg-rose-50 text-rose-700 ring-rose-200",
  refund_pending: "bg-amber-50 text-amber-700 ring-amber-200",
};
