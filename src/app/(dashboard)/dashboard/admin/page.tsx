"use client";

import Link from "next/link";
import { CreditCard, Layers, Sprout, Users } from "lucide-react";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import {
  useAdminBatches,
  useAdminPayments,
  useAdminUsers,
} from "@/hooks/use-admin";
import { useCrops } from "@/hooks/use-crops";
import { formatMoney } from "@/lib/utils";

const cards = [
  {
    href: "/dashboard/admin/users",
    title: "Users",
    description: "View users and verify or unverify operators.",
    icon: Users,
  },
  {
    href: "/dashboard/admin/crops",
    title: "Crops",
    description: "Create, edit, and deactivate crop catalog entries.",
    icon: Sprout,
  },
  {
    href: "/dashboard/admin/batches",
    title: "Batches",
    description: "Monitor all harvest batches across operators.",
    icon: Layers,
  },
  {
    href: "/dashboard/admin/payments",
    title: "Payments",
    description: "Review Stripe payment records and paid revenue.",
    icon: CreditCard,
  },
];

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 text-2xl font-bold text-foreground">{value}</p>
    </div>
  );
}

export default function AdminDashboardPage() {
  const usersQuery = useAdminUsers();
  const batchesQuery = useAdminBatches();
  const paymentsQuery = useAdminPayments();
  const cropsQuery = useCrops({ isActive: true });

  const isLoading =
    usersQuery.isLoading ||
    batchesQuery.isLoading ||
    paymentsQuery.isLoading ||
    cropsQuery.isLoading;

  const isError =
    usersQuery.isError ||
    batchesQuery.isError ||
    paymentsQuery.isError ||
    cropsQuery.isError;

  const users = usersQuery.data?.users ?? [];
  const batches = batchesQuery.data?.batches ?? [];
  const payments = paymentsQuery.data?.payments ?? [];
  const crops = cropsQuery.data?.crops ?? [];

  const verifiedOperators = users.filter(
    (user) => user.role === "operator" && user.isVerified,
  ).length;
  const pendingOperators = users.filter(
    (user) => user.role === "operator" && !user.isVerified,
  ).length;
  const openBatches = batches.filter((batch) => batch.status === "open").length;

  const summary = paymentsQuery.data?.summary;
  const paidPayments = payments.filter((payment) => payment.status === "PAID");
  const paidRevenue =
    summary?.totalPaidRevenue ??
    paidPayments.reduce((sum, payment) => sum + (payment.amount ?? 0), 0);
  const paidPaymentsCount = summary?.paidPaymentsCount ?? paidPayments.length;

  const retryAll = () => {
    void usersQuery.refetch();
    void batchesQuery.refetch();
    void paymentsQuery.refetch();
    void cropsQuery.refetch();
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-foreground">Admin dashboard</h1>
        <p className="mt-2 text-sm text-muted">
          Manage users, crops, batches, and payments from one place.
        </p>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton key={index} className="h-28 w-full rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <EmptyState
          title="Could not load admin stats"
          description="Please try again in a moment."
          action={
            <button
              type="button"
              onClick={retryAll}
              className="text-sm font-bold text-forest hover:underline"
            >
              Try again
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label="Total users" value={String(users.length)} />
          <Stat label="Verified operators" value={String(verifiedOperators)} />
          <Stat
            label="Operators pending verification"
            value={String(pendingOperators)}
          />
          <Stat label="Active crops" value={String(crops.length)} />
          <Stat label="Total batches" value={String(batches.length)} />
          <Stat label="Open batches" value={String(openBatches)} />
          <Stat label="Paid revenue" value={formatMoney(paidRevenue)} />
          <Stat label="Paid payments" value={String(paidPaymentsCount)} />
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className="rounded-2xl border border-border bg-surface p-5 shadow-sm transition hover:border-forest/30 hover:shadow-md"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest/10 text-forest">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-semibold text-foreground">{card.title}</h2>
              <p className="mt-1 text-sm text-muted">{card.description}</p>
              <p className="mt-4 text-sm font-semibold text-forest">Open →</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
