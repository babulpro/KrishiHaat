"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BatchCard } from "@/components/batches/batch-card";
import { Reveal } from "@/components/home/reveal";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { useLatestBatches } from "@/hooks/use-batches";

export function LatestBatches() {
  const { data, isLoading, isError } = useLatestBatches();
  const batches = data?.batches ?? [];

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
      <Reveal className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-[0.25em] text-leaf">
            Open harvest batches
          </p>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
            Reserve fresh produce before harvest
          </h2>
          <p className="mt-4 text-sm leading-7 text-muted sm:text-base">
            Browse the latest open batches from verified farmer groups.
          </p>
        </div>
        <Link
          href="/batches"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-forest hover:underline"
        >
          View all batches <ArrowRight className="h-4 w-4" />
        </Link>
      </Reveal>

      {isLoading ? (
        <div className="mt-8 grid gap-5 sm:mt-10 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-[380px] rounded-2xl sm:h-[420px]" />
          ))}
        </div>
      ) : isError ? (
        <EmptyState
          className="mt-8 sm:mt-10"
          title="Could not load harvest batches"
          description="Please refresh or check back in a moment."
        />
      ) : batches.length === 0 ? (
        <EmptyState
          className="mt-8 sm:mt-10"
          title="No open batches right now"
          description="New harvests will appear here when operators post them."
        />
      ) : (
        <div className="mt-8 grid gap-5 sm:mt-10 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
          {batches.map((batch) => (
            <BatchCard key={batch._id} batch={batch} />
          ))}
        </div>
      )}
    </section>
  );
}
