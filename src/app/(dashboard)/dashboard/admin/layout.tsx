"use client";

import { BarChart3, CreditCard, Layers, Sprout, UserRound, Users } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { RoleGuard } from "@/components/auth/role-guard";

const nav = [
  { href: "/dashboard/admin", label: "Overview", icon: BarChart3 },
  { href: "/dashboard/admin/users", label: "Users", icon: Users },
  { href: "/dashboard/admin/crops", label: "Crops", icon: Sprout },
  { href: "/dashboard/admin/batches", label: "Batches", icon: Layers },
  { href: "/dashboard/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/dashboard/profile", label: "Profile", icon: UserRound },
];

export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard roles={["admin"]}>
      <DashboardShell title="Admin dashboard" nav={nav}>{children}</DashboardShell>
    </RoleGuard>
  );
}
