"use client";

import { Suspense, type ReactNode } from "react";
import { AiAssistantWidget } from "@/components/ai/ai-assistant-widget";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { QueryProvider } from "@/components/providers/query-provider";
import { ToastProvider } from "@/components/providers/toast-provider";
import { AuthProvider } from "@/components/providers/auth-provider";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <QueryProvider>
        <AuthProvider>
          <ToastProvider />
          {children}
          <Suspense fallback={null}>
            <AiAssistantWidget />
          </Suspense>
        </AuthProvider>
      </QueryProvider>
    </ThemeProvider>
  );
}
