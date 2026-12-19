"use client";

import { Toaster } from "sonner";

export function ToastProvider() {
  return (
    <Toaster
      position="top-center"
      richColors
      closeButton
      toastOptions={{
        classNames: {
          toast: "rounded-xl border-border bg-surface text-foreground",
          description: "text-muted",
        },
      }}
    />
  );
}
