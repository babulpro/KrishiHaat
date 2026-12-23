import { Skeleton } from "@/components/ui/feedback";

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-10 sm:space-y-6 sm:px-6 sm:py-12 lg:px-8">
      <Skeleton className="h-9 w-2/3 max-w-md sm:h-10" />
      <Skeleton className="h-5 w-1/2 max-w-sm" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-56 w-full rounded-2xl sm:h-64" />
        ))}
      </div>
    </div>
  );
}
