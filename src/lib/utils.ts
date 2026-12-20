import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Batch } from "@/lib/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBdt(value: number) {
  return `৳ ${new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 0,
  }).format(value)}`;
}

export function formatMoney(value: number) {
  return formatBdt(value);
}

export function formatQuantity(value: number) {
  return `${new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 2,
  }).format(value)} kg`;
}

export function formatDate(
  value?: string,
  options?: Intl.DateTimeFormatOptions,
) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat(
    "en-BD",
    options ?? {
      day: "numeric",
      month: "short",
      year: "numeric",
    },
  ).format(date);
}

export function truncate(value: string, maxLength = 90) {
  if (value.length <= maxLength) return value;
  return `${value.slice(0, maxLength).trimEnd()}…`;
}

export function isBatchSoldOut(batch: Batch) {
  return batch.availableKg <= 0;
}

export function isHarvestPassed(batch: Batch) {
  return new Date(batch.harvestDate).getTime() < Date.now();
}

export function getBatchAvailabilityPercent(batch: Batch) {
  if (!batch.totalKg || batch.totalKg <= 0) return 0;
  const remaining = Math.max(0, Math.min(batch.availableKg, batch.totalKg));
  return Math.round((remaining / batch.totalKg) * 100);
}
