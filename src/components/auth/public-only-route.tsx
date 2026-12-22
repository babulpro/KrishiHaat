"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AuthLoading } from "@/components/auth/auth-loading";
import { useAuth } from "@/components/providers/auth-provider";
import { DASHBOARD_HOME } from "@/lib/constants";

export function PublicOnlyRoute({
  children,
  redirectTo,
  skipRedirect = false,
}: {
  children: ReactNode;
  redirectTo?: string;
  /**
   * Keeps the page mounted even after the visitor becomes authenticated.
   * Used on register so a fresh signup stays on the page with a toast + navbar update.
   */
  skipRedirect?: boolean;
}) {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (skipRedirect) return;
    if (isLoading || !isAuthenticated || !user) return;
    router.replace(redirectTo ?? DASHBOARD_HOME[user.role]);
  }, [skipRedirect, isLoading, isAuthenticated, user, redirectTo, router]);

  if (isLoading) {
    return <AuthLoading />;
  }

  if (isAuthenticated && user && !skipRedirect) {
    return <AuthLoading label="Redirecting to your dashboard..." />;
  }

  return <>{children}</>;
}
