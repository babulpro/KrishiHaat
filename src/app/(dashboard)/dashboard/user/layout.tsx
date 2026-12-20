import { Package, Receipt } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { RoleGuard } from "@/components/auth/role-guard";

const nav = [
  { href: "/dashboard/user/orders", label: "My Orders", icon: Package },
  { href: "/dashboard/user/payments", label: "My Payments", icon: Receipt },
];

export default function UserDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard roles={["user"]}>
      <DashboardShell title="Buyer dashboard" nav={nav}>{children}</DashboardShell>
    </RoleGuard>
  );
}
