"use client";

import { CreditCard, Crown, LayoutGrid, PlusSquare, UserRound } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { RoleGuard } from "@/components/auth/role-guard";

const nav = [
  { href: "/dashboard/operator", label: "Overview", icon: LayoutGrid },
  { href: "/dashboard/operator/batches", label: "My Batches", icon: LayoutGrid },
  { href: "/dashboard/operator/batches/new", label: "Create Batch", icon: PlusSquare },
  { href: "/dashboard/operator/payments", label: "Payments", icon: CreditCard },
  { href: "/dashboard/operator/premium", label: "Premium", icon: Crown },
  { href: "/dashboard/profile", label: "Profile", icon: UserRound },
];

export default function OperatorDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard roles={["operator"]}>
      <DashboardShell title="Operator dashboard" nav={nav}>{children}</DashboardShell>
    </RoleGuard>
  );
}
