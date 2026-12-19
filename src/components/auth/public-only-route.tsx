"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AuthLoading } from "@/components/auth/auth-loading";
import { useAuth } from "@/components/providers/auth-provider";
import { DASHBOARD_HOME } from "@/lib/constants";

export function PublicOnlyRoute({
  children,
  redirectTo,
}: {
  children: ReactNode;
  redirectTo?: string;
}) {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading || !isAuthenticated || !user) return;
    router.replace(redirectTo ?? DASHBOARD_HOME[user.role]);
  }, [isLoading, isAuthenticated, user, redirectTo, router]);

  if (isLoading) {
    return <AuthLoading />;
  }

  if (isAuthenticated && user) {
    return <AuthLoading label="Redirecting to your dashboard..." />;
  }

  return <>{children}</>;
}
