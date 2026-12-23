"use client";

import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { PremiumUsageBanner } from "@/components/operator/premium-banner";
import { useMyBatches } from "@/hooks/use-operator-batches";
import { apiDelete, apiPatch } from "@/lib/api";
import { formatDate, formatMoney, formatQuantity } from "@/lib/utils";
import type { Batch, BatchStatus } from "@/lib/types";

const nextActions: Record<string, { label: string; status: BatchStatus; variant?: "primary" | "outline" | "danger" }[]> = {
  open: [
    { label: "Mark dispatched", status: "dispatched", variant: "primary" },
    { label: "Cancel batch", status: "cancelled", variant: "danger" },
  ],
  dispatched: [{ label: "Mark delivered", status: "delivered", variant: "primary" }],
};

export default function OperatorBatchesPage() {
  const qc = useQueryClient();
  const { data, isLoading, isError } = useMyBatches();
  const batches = data?.batches ?? [];

  const statusMut = useMutation({
    mutationFn: ({ id, status }: { id: string; status: BatchStatus }) =>
      apiPatch(`/api/batches/${id}/status`, { status }),
    onSuccess: () => {
      toast.success("Batch status updated.");
      qc.invalidateQueries({ queryKey: ["batches"] });
    },
    onError: (e: Error) => toast.error(e.message || "Could not update status"),
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => apiDelete(`/api/batches/${id}`),
    onSuccess: () => {
      toast.success("Batch deleted.");
      qc.invalidateQueries({ queryKey: ["batches"] });
    },
    onError: (e: Error) => toast.error(e.message || "Could not delete batch"),
  });

  const onDelete = (b: Batch) => {
    if (!confirm(`Delete "${b.title}"? This only works if the batch has no orders.`)) return;
    deleteMut.mutate(b._id);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground sm:text-2xl">My Batches</h1>
          <p className="mt-1 text-sm text-muted">Manage your harvest listings, status, and orders.</p>
        </div>
        <Link href="/dashboard/operator/batches/new" className="block w-full sm:w-auto">
          <Button className="w-full sm:w-auto">Create batch</Button>
        </Link>
      </div>

      <PremiumUsageBanner />

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-40 w-full rounded-2xl sm:h-32" />)}</div>
      ) : isError ? (
        <EmptyState title="Could not load your batches" description="Please try again in a moment." />
      ) : batches.length === 0 ? (
        <EmptyState title="No batches yet" description="Create your first harvest batch to start receiving pre-orders."
          action={<Link href="/dashboard/operator/batches/new" className="text-sm font-bold text-forest hover:underline">Create batch</Link>} />
      ) : (
        <div className="space-y-3">
          {batches.map((b) => (
            <div key={b._id} className="rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="break-words font-bold text-foreground">{b.title}</p>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold capitalize text-slate-700">{b.status}</span>
                  </div>
                  <p className="mt-1 break-words text-sm text-muted">
                    {b.cropName} • {b.district ?? b.location?.district ?? "—"} • Harvest {formatDate(b.harvestDate)}
                  </p>
                  <p className="mt-1 break-words text-sm text-muted">
                    {formatMoney(b.pricePerKg)}/kg • {formatQuantity(b.availableKg)} available / {formatQuantity(b.totalKg)} total • Min {formatQuantity(b.minOrderKg)}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                  <Link href={`/dashboard/operator/batches/${b._id}/orders`} className="block sm:inline-block">
                    <Button variant="outline" size="sm" className="w-full sm:w-auto">View orders</Button>
                  </Link>
                  {b.status === "open" ? (
                    <Link href={`/dashboard/operator/batches/${b._id}/edit`} className="block sm:inline-block">
                      <Button variant="outline" size="sm" className="w-full sm:w-auto">Edit</Button>
                    </Link>
                  ) : null}
                  {(nextActions[b.status] ?? []).map((a) => (
                    <Button key={a.status} variant={a.variant ?? "outline"} size="sm" className="w-full sm:w-auto"
                      loading={statusMut.isPending && statusMut.variables?.id === b._id && statusMut.variables?.status === a.status}
                      disabled={statusMut.isPending || deleteMut.isPending}
                      onClick={() => statusMut.mutate({ id: b._id, status: a.status })}>
                      {a.label}
                    </Button>
                  ))}
                  <Button variant="ghost" size="sm" className="w-full sm:w-auto" disabled={statusMut.isPending || deleteMut.isPending}
                    loading={deleteMut.isPending && deleteMut.variables === b._id}
                    onClick={() => onDelete(b)}>
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
