"use client";

import Link from "next/link";
import { CreditCard, Layers, Sprout, Users } from "lucide-react";
import { AdminRevenueChart } from "@/components/dashboard/admin-revenue-chart";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { useAdminStats } from "@/hooks/use-stats";
import { formatMoney } from "@/lib/utils";

const cards = [
  {
    href: "/dashboard/admin/users",
    title: "Users",
    description: "Change roles, verify operators, and delete users with all activity.",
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
    description: "Review order payments, operator subscriptions, and revenue.",
    icon: CreditCard,
  },
];

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
      <p className="text-xs text-muted sm:text-sm">{label}</p>
      <p className="mt-1.5 break-words text-lg font-bold text-foreground sm:mt-2 sm:text-2xl">{value}</p>
    </div>
  );
}

export default function AdminDashboardPage() {
  const statsQuery = useAdminStats();
  const stats = statsQuery.data;

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6">
        <h1 className="text-xl font-bold text-foreground sm:text-2xl">Admin dashboard</h1>
        <p className="mt-2 text-sm text-muted">
          Manage users, crops, batches, and payments from one place.
        </p>
      </div>

      {statsQuery.isLoading ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton key={index} className="h-24 w-full rounded-2xl sm:h-28" />
          ))}
        </div>
      ) : statsQuery.isError ? (
        <EmptyState
          title="Could not load admin stats"
          description="Please try again in a moment."
          action={
            <button
              type="button"
              onClick={() => void statsQuery.refetch()}
              className="text-sm font-bold text-forest hover:underline"
            >
              Try again
            </button>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <Stat label="Total users" value={String(stats?.users.total ?? 0)} />
            <Stat
              label="Operators"
              value={String(stats?.users.operators ?? 0)}
            />
            <Stat
              label="Operators pending verification"
              value={String(stats?.users.pendingOperators ?? 0)}
            />
            <Stat label="Active crops" value={String(stats?.crops.active ?? 0)} />
            <Stat label="Total batches" value={String(stats?.batches.total ?? 0)} />
            <Stat label="Open batches" value={String(stats?.batches.open ?? 0)} />
            <Stat
              label="Total paid revenue"
              value={formatMoney(stats?.payments.totalPaidRevenue ?? 0)}
            />
            <Stat
              label="Order revenue"
              value={formatMoney(stats?.payments.orderRevenue ?? 0)}
            />
            <Stat
              label="Subscription revenue"
              value={formatMoney(stats?.payments.subscriptionRevenue ?? 0)}
            />
            <Stat
              label="Paid payments"
              value={String(stats?.payments.paidPaymentsCount ?? 0)}
            />
          </div>

          <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
            <div className="border-b border-border px-4 py-4 sm:px-5">
              <h2 className="text-base font-bold text-foreground sm:text-lg">
                Paid revenue by source
              </h2>
              <p className="mt-1 text-sm text-muted">
                Aggregated from confirmed order payments and operator Premium subscriptions.
              </p>
            </div>
            <div className="p-3 sm:p-5">
              {stats?.chart.revenueByCrop.length ? (
                <AdminRevenueChart data={stats.chart.revenueByCrop} />
              ) : (
                <EmptyState
                  title="No paid revenue yet"
                  description="The chart will appear after the first paid order or subscription."
                />
              )}
            </div>
          </div>
        </>
      )}

      <div className="grid gap-3 min-[420px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className="rounded-2xl border border-border bg-surface p-4 shadow-sm transition hover:border-forest/30 hover:shadow-md sm:p-5"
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
