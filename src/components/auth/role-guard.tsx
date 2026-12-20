"use client";

import { Suspense, type ReactNode } from "react";
import { AuthLoading } from "@/components/auth/auth-loading";
import { ProtectedRoute } from "@/components/auth/protected-route";
import type { Role } from "@/lib/types";

export function RoleGuard({
  roles,
  children,
}: {
  roles: Role[];
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<AuthLoading />}>
      <ProtectedRoute allowedRoles={roles}>{children}</ProtectedRoute>
    </Suspense>
  );
}
