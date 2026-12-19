import type { HTMLAttributes } from "react";
import { STATUS_BADGE_CLASSES } from "@/lib/constants";
import { cn } from "@/lib/utils";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  status?: string;
}

export function Badge({
  status,
  className,
  children,
  ...props
}: BadgeProps) {
  const statusClasses = status
    ? STATUS_BADGE_CLASSES[status] ??
      "bg-slate-100 text-slate-700 ring-slate-200"
    : "bg-slate-100 text-slate-700 ring-slate-200";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset",
        statusClasses,
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
