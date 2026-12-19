import type { LabelHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Label({
  className,
  children,
  ...props
}: LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn(
        "mb-1.5 block text-sm font-semibold text-foreground",
        className,
      )}
      {...props}
    >
      {children}
    </label>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;

  return (
    <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
      {message}
    </p>
  );
}

export function HelperText({ children }: { children?: ReactNode }) {
  if (!children) return null;

  return <p className="mt-1.5 text-xs text-muted">{children}</p>;
}
