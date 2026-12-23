import { Skeleton } from "@/components/ui/feedback";

export default function DashboardLoading() {
  return (
    <div className="space-y-5 sm:space-y-6">
      <div>
        <Skeleton className="h-8 w-56 max-w-full sm:w-64" />
        <Skeleton className="mt-2 h-5 w-full max-w-sm sm:w-96" />
      </div>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full rounded-2xl sm:h-28" />
        ))}
      </div>
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
