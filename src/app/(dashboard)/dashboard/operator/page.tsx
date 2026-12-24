"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { PremiumUsageBanner } from "@/components/operator/premium-banner";
import { useMyBatches } from "@/hooks/use-operator-batches";
import { useOperatorStats } from "@/hooks/use-stats";
import { STATUS_BADGE_CLASSES, statusLabel } from "@/lib/constants";
import { formatDate, formatMoney, formatQuantity } from "@/lib/utils";

function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
      <p className="text-xs text-muted sm:text-sm">{label}</p>
      <p className="mt-1.5 break-words text-lg font-bold text-foreground sm:mt-2 sm:text-2xl">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

export default function OperatorDashboardPage() {
  const batchesQuery = useMyBatches();
  const statsQuery = useOperatorStats();
  const batches = batchesQuery.data?.batches ?? [];
  const stats = statsQuery.data;
  const isLoading = batchesQuery.isLoading || statsQuery.isLoading;
  const isError = batchesQuery.isError || statsQuery.isError;

  const retryAll = () => {
    void batchesQuery.refetch();
    void statsQuery.refetch();
  };

  const recent = batches.slice(0, 5);

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground sm:text-2xl">Operator overview</h1>
          <p className="mt-1 text-sm text-muted">
            Track your harvest listings, orders, and payments in one place.
          </p>
        </div>
        <Link href="/dashboard/operator/batches/new" className="block w-full sm:w-auto">
          <Button className="w-full sm:w-auto">Create batch</Button>
        </Link>
      </div>

      <PremiumUsageBanner />

      {isLoading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full rounded-2xl sm:h-28" />
            ))}
          </div>
          <Skeleton className="h-72 w-full rounded-2xl" />
        </div>
      ) : isError ? (
        <EmptyState
          title="Could not load your overview"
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
        <>
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <Stat label="Total batches" value={String(stats?.totalBatches ?? 0)} />
            <Stat label="Open batches" value={String(stats?.openBatches ?? 0)} />
            <Stat
              label="Total kg sold"
              value={formatQuantity(stats?.totalKgSold ?? 0)}
            />
            <Stat
              label="Total revenue"
              value={formatMoney(stats?.totalRevenue ?? 0)}
              hint="From paid orders"
            />
            <Stat
              label="Total orders"
              value={String(stats?.totalOrders ?? 0)}
              hint="Across all your batches"
            />
            <Stat
              label="Payment done"
              value={String(stats?.paidOrdersCount ?? 0)}
              hint={`${formatMoney(stats?.totalRevenue ?? 0)} received`}
            />
            <Stat
              label="Payment not done"
              value={String(stats?.unpaidOrdersCount ?? 0)}
              hint={`${formatMoney(stats?.unpaidRevenue ?? 0)} awaiting payment`}
            />
            <Stat
              label="Available stock"
              value={formatQuantity(stats?.availableKg ?? 0)}
              hint="Still open for orders"
            />
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-3">
            <Link href="/dashboard/operator/payments" className="block sm:inline-block">
              <Button className="w-full sm:w-auto">Payments &amp; orders</Button>
            </Link>
            <Link href="/dashboard/operator/batches" className="block sm:inline-block">
              <Button variant="outline" className="w-full sm:w-auto">My batches</Button>
            </Link>
            <Link href="/dashboard/operator/batches/new" className="block sm:inline-block">
              <Button variant="outline" className="w-full sm:w-auto">Create batch</Button>
            </Link>
          </div>

          {batches.length === 0 ? (
            <EmptyState
              title="No batches yet"
              description="Create your first harvest batch to start receiving pre-orders."
              action={
                <Link href="/dashboard/operator/batches/new" className="text-sm font-bold text-forest hover:underline">
                  Create batch
                </Link>
              }
            />
          ) : (
            <div className="rounded-2xl border border-border bg-surface shadow-sm">
              <div className="border-b border-border px-4 py-4 sm:px-5">
                <h2 className="text-base font-bold text-foreground sm:text-lg">Recent batches</h2>
              </div>
              <div className="divide-y divide-border">
                {recent.map((b) => (
                  <div key={b._id} className="flex flex-col gap-3 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="break-words font-semibold text-foreground">{b.title}</p>
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${STATUS_BADGE_CLASSES[b.status] ?? "bg-slate-100 text-slate-700"}`}>
                          {statusLabel(b.status)}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-muted">
                        {b.cropName} • {b.district ?? b.location?.district ?? "—"} • Harvest {formatDate(b.harvestDate)}
                      </p>
                      <p className="mt-1 text-sm text-muted">
                        {formatQuantity(b.availableKg)} available / {formatQuantity(b.totalKg)} total • {formatMoney(b.pricePerKg)}/kg
                      </p>
                    </div>
                    <Link
                      href={`/dashboard/operator/batches/${b._id}/orders`}
                      className="inline-flex min-h-11 self-start items-center text-sm font-bold text-forest hover:underline lg:shrink-0"
                    >
                      View orders →
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
