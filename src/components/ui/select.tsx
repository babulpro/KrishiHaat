import type { SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface SelectProps
  extends SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
}

export function Select({
  className,
  error,
  children,
  ...props
}: SelectProps) {
  return (
    <select
      className={cn(
        "h-11 w-full rounded-xl border bg-surface px-3 text-sm text-foreground shadow-sm outline-none transition focus-visible:ring-2 focus-visible:ring-leaf",
        error
          ? "border-rose-400 focus-visible:ring-rose-300"
          : "border-border",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}
