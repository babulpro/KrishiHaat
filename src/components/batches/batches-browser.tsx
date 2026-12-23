"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { BatchCard } from "@/components/batches/batch-card";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { DISTRICTS } from "@/constants/districts";
import { useBatches } from "@/hooks/use-batches";
import { BATCH_SORT_OPTIONS, CROP_CATEGORIES, DEFAULT_PAGE_SIZE } from "@/lib/constants";
import type { BatchSort, CropCategory } from "@/lib/types";

export function BatchesBrowser() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  const search = sp.get("search") ?? "";
  const category = (sp.get("category") ?? "") as CropCategory | "";
  const district = sp.get("district") ?? "";
  const sort = (sp.get("sort") ?? "") as BatchSort | "";
  const page = Math.max(1, Number(sp.get("page") || "1") || 1);

  const [searchInput, setSearchInput] = useState(search);
  const [prevSearch, setPrevSearch] = useState(search);
  if (search !== prevSearch) {
    setPrevSearch(search);
    setSearchInput(search);
  }

  const pushParams = (next: Record<string, string>, resetPage = false) => {
    const params = new URLSearchParams(sp.toString());
    Object.entries(next).forEach(([k, v]) => {
      if (v) params.set(k, v);
      else params.delete(k);
    });
    if (resetPage) params.set("page", "1");
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  useEffect(() => {
    const t = setTimeout(() => {
      if (searchInput !== search) {
        pushParams({ search: searchInput.trim() }, true);
      }
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const { data, isLoading, isError } = useBatches({
    search: search || undefined,
    category: category || undefined,
    district: district || undefined,
    sort: sort || undefined,
    page,
    limit: DEFAULT_PAGE_SIZE,
  });

  const batches = data?.batches ?? [];
  const totalPages = data?.totalPages ?? 1;
  const total = data?.total ?? 0;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
    .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
    .reduce<number[]>((acc, p) => {
      const last = acc[acc.length - 1];
      if (last && p - last > 1) acc.push(-1);
      acc.push(p);
      return acc;
    }, []);

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
      <div className="max-w-2xl">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-leaf">
          Harvest marketplace
        </p>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
          Browse open harvest batches
        </h1>
        <p className="mt-3 text-sm leading-7 text-muted sm:mt-4 sm:text-base">
          Search and filter fresh batches posted by verified farmer groups.
        </p>
      </div>

      <div className="mt-6 grid gap-3 rounded-2xl border border-border bg-surface p-3 shadow-sm sm:mt-8 sm:p-4 md:grid-cols-2 xl:grid-cols-5">
        <label className="relative xl:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <Input
            className="pl-9"
            placeholder="Search by title or crop..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </label>
        <Select value={category} onChange={(e) => pushParams({ category: e.target.value }, true)}>
          <option value="">All categories</option>
          {CROP_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </Select>
        <Select value={district} onChange={(e) => pushParams({ district: e.target.value }, true)}>
          <option value="">All districts</option>
          {DISTRICTS.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </Select>
        <Select value={sort} onChange={(e) => pushParams({ sort: e.target.value }, true)}>
          <option value="">Sort: Default</option>
          {BATCH_SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </Select>
      </div>

      <div className="mt-4 text-sm text-muted">
        {isLoading ? "Loading batches..." : `${total} batch${total === 1 ? "" : "es"} found`}
      </div>

      {isLoading ? (
        <div className="mt-6 grid gap-5 sm:mt-8 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 9 }).map((_, i) => (
            <Skeleton key={i} className="h-[380px] rounded-2xl sm:h-[420px]" />
          ))}
        </div>
      ) : isError ? (
        <EmptyState
          className="mt-6 sm:mt-8"
          title="Could not load batches"
          description="Please try again in a moment."
        />
      ) : batches.length === 0 ? (
        <EmptyState
          className="mt-6 sm:mt-8"
          title="No batches match your filters"
          description="Try a different search, category, district, or sort."
        />
      ) : (
        <div className="mt-6 grid gap-5 sm:mt-8 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
          {batches.map((batch) => (
            <BatchCard key={batch._id} batch={batch} />
          ))}
        </div>
      )}

      {!isLoading && !isError && totalPages > 1 ? (
        <div className="mt-8 flex flex-wrap items-center justify-center gap-1.5 sm:mt-10 sm:gap-2">
          <Button variant="outline" size="sm" className="px-3" disabled={page <= 1} onClick={() => pushParams({ page: String(page - 1) })}>
            Previous
          </Button>
          {pages.map((p, i) =>
            p === -1 ? (
              <span key={`e-${i}`} className="px-1 text-muted sm:px-2">…</span>
            ) : (
              <button
                key={p}
                onClick={() => pushParams({ page: String(p) })}
                aria-current={p === page ? "page" : undefined}
                className={`h-10 min-w-10 rounded-xl px-2.5 text-sm font-semibold sm:px-3 ${
                  p === page
                    ? "bg-forest text-white"
                    : "border border-border bg-surface text-foreground hover:bg-background"
                }`}
              >
                {p}
              </button>
            ),
          )}
          <Button variant="outline" size="sm" className="px-3" disabled={page >= totalPages} onClick={() => pushParams({ page: String(page + 1) })}>
            Next
          </Button>
        </div>
      ) : null}
    </section>
  );
}
