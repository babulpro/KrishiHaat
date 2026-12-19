"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AuthLoading } from "@/components/auth/auth-loading";
import { useAuth } from "@/components/providers/auth-provider";
import { DASHBOARD_HOME } from "@/lib/constants";

export function PublicOnlyRoute({ children }: { children: ReactNode }) {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading || !isAuthenticated || !user) return;
    router.replace(DASHBOARD_HOME[user.role]);
  }, [isLoading, isAuthenticated, user, router]);

  if (isLoading) {
    return <AuthLoading />;
  }

  if (isAuthenticated && user) {
    return <AuthLoading label="Redirecting to your dashboard..." />;
  }

  return <>{children}</>;
}
