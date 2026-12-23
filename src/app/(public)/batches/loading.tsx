import { Skeleton } from "@/components/ui/feedback";

export default function BatchesLoading() {
  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-10 sm:space-y-6 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
      <Skeleton className="h-9 w-56 sm:h-10 sm:w-64" />
      <Skeleton className="h-5 w-96 max-w-full" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 9 }).map((_, i) => (
          <Skeleton key={i} className="h-80 w-full rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
