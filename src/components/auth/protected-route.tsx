"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AuthLoading } from "@/components/auth/auth-loading";
import { useAuth } from "@/components/providers/auth-provider";
import { DASHBOARD_HOME } from "@/lib/constants";
import type { Role } from "@/lib/types";

export function ProtectedRoute({
  children,
  allowedRoles,
}: {
  children: ReactNode;
  allowedRoles?: Role[];
}) {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const roleAllowed =
    !allowedRoles?.length ||
    Boolean(user && allowedRoles.includes(user.role));

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated || !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }

    if (!roleAllowed) {
      router.replace(DASHBOARD_HOME[user.role]);
    }
  }, [isLoading, isAuthenticated, user, roleAllowed, pathname, router]);

  if (isLoading) {
    return <AuthLoading />;
  }

  if (!isAuthenticated || !user) {
    return <AuthLoading label="Redirecting to login..." />;
  }

  if (!roleAllowed) {
    return <AuthLoading label="Redirecting to your dashboard..." />;
  }

  return <>{children}</>;
}
