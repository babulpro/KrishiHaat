"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { useMyBatches } from "@/hooks/use-operator-batches";
import { useOperatorStats } from "@/hooks/use-stats";
import { STATUS_BADGE_CLASSES, statusLabel } from "@/lib/constants";
import { formatDate, formatMoney, formatQuantity } from "@/lib/utils";

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 text-2xl font-bold text-foreground">{value}</p>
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
  const latestOrdersHref = batches[0]
    ? `/dashboard/operator/batches/${batches[0]._id}/orders`
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Operator overview</h1>
          <p className="mt-1 text-sm text-muted">
            Track your harvest listings and jump into batch management.
          </p>
        </div>
        <Link href="/dashboard/operator/batches/new">
          <Button>Create batch</Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full rounded-2xl" />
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
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Total batches" value={String(stats?.totalBatches ?? 0)} />
            <Stat label="Open batches" value={String(stats?.openBatches ?? 0)} />
            <Stat
              label="Total kg sold"
              value={formatQuantity(stats?.totalKgSold ?? 0)}
            />
            <Stat
              label="Total revenue"
              value={formatMoney(stats?.totalRevenue ?? 0)}
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/dashboard/operator/batches">
              <Button variant="outline">My batches</Button>
            </Link>
            <Link href="/dashboard/operator/batches/new">
              <Button variant="outline">Create batch</Button>
            </Link>
            {latestOrdersHref ? (
              <Link href={latestOrdersHref}>
                <Button variant="outline">Latest order summary</Button>
              </Link>
            ) : (
              <span className="inline-flex h-11 items-center rounded-xl border border-dashed border-border px-5 text-sm text-muted">
                No order summaries yet
              </span>
            )}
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
              <div className="border-b border-border px-5 py-4">
                <h2 className="text-lg font-bold text-foreground">Recent batches</h2>
              </div>
              <div className="divide-y divide-border">
                {recent.map((b) => (
                  <div key={b._id} className="flex flex-col gap-3 p-5 lg:flex-row lg:items-center lg:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-foreground">{b.title}</p>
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
                      className="shrink-0 text-sm font-bold text-forest hover:underline"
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
