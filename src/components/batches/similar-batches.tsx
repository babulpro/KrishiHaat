"use client";

import Link from "next/link";
import { BatchCard } from "@/components/batches/batch-card";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { useBatches } from "@/hooks/use-batches";
import type { Batch } from "@/lib/types";

const SIMILAR_LIMIT = 9;
const VISIBLE_LIMIT = 6;

function matchesCurrentCrop(candidate: Batch, current: Batch) {
  if (candidate._id === current._id) return false;
  if (candidate.status !== "open") return false;
  if (current.cropId && candidate.cropId) {
    return candidate.cropId === current.cropId;
  }
  return candidate.cropName === current.cropName;
}

export function SimilarBatches({ batch }: { batch: Batch }) {
  const sameCropQuery = useBatches(
    {
      cropId: batch.cropId || undefined,
      search: batch.cropId ? undefined : batch.cropName,
      sort: "harvest-soonest",
      page: 1,
      limit: SIMILAR_LIMIT,
    },
    { enabled: Boolean(batch.cropId || batch.cropName), staleTime: 60_000 },
  );

  const sameCrop = (sameCropQuery.data?.batches ?? []).filter((candidate) =>
    matchesCurrentCrop(candidate, batch),
  );

  const needsCategoryFallback =
    sameCropQuery.isSuccess && sameCrop.length === 0 && Boolean(batch.category);

  const categoryQuery = useBatches(
    {
      category: batch.category,
      sort: "harvest-soonest",
      page: 1,
      limit: SIMILAR_LIMIT,
    },
    { enabled: needsCategoryFallback, staleTime: 60_000 },
  );

  const categoryFallback = (categoryQuery.data?.batches ?? [])
    .filter((candidate) => candidate._id !== batch._id)
    .slice(0, VISIBLE_LIMIT);

  const isLoading =
    sameCropQuery.isLoading || (needsCategoryFallback && categoryQuery.isLoading);
  const similar = (sameCrop.length > 0 ? sameCrop : categoryFallback).slice(
    0,
    VISIBLE_LIMIT,
  );
  const isFallback = sameCrop.length === 0 && categoryFallback.length > 0;
  const browseHref = isFallback && batch.category
    ? `/batches?category=${encodeURIComponent(batch.category)}`
    : `/batches?search=${encodeURIComponent(batch.cropName || "")}`;

  return (
    <section
      aria-labelledby="similar-batches-heading"
      className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 sm:pb-16 lg:px-8 lg:pb-20"
    >
      <div className="border-t border-border pt-8 sm:pt-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-leaf">
              Similar products
            </p>
            <h2
              id="similar-batches-heading"
              className="mt-2 text-xl font-bold tracking-tight text-foreground sm:text-2xl"
            >
              {isFallback
                ? `More in ${batch.category}`
                : `More ${batch.cropName} batches`}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
              {isFallback
                ? `No other open ${batch.cropName} batches right now. Explore similar listings in ${batch.category}.`
                : `Other open ${batch.cropName} listings from verified operators.`}
            </p>
          </div>
          <Link
            href={browseHref}
            className="inline-flex min-h-11 shrink-0 items-center text-sm font-bold text-forest hover:underline"
          >
            View all batches →
          </Link>
        </div>

        {isLoading ? (
          <div className="mt-6 grid gap-5 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-[380px] rounded-2xl sm:h-[420px]" />
            ))}
          </div>
        ) : sameCropQuery.isError ? (
          <EmptyState
            className="mt-6"
            title="Could not load similar batches"
            description="Please try again in a moment."
          />
        ) : similar.length === 0 ? (
          <EmptyState
            className="mt-6"
            title="No similar batches right now"
            description={`There are no other open ${batch.cropName} batches listed at the moment.`}
            action={
              <Link
                href="/batches"
                className="text-sm font-bold text-forest hover:underline"
              >
                Browse all open batches
              </Link>
            }
          />
        ) : (
          <div className="mt-6 grid gap-5 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
            {similar.map((candidate) => (
              <BatchCard key={candidate._id} batch={candidate} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
