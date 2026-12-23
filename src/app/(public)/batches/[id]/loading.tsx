import { Skeleton } from "@/components/ui/feedback";

export default function BatchDetailsLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
      <Skeleton className="h-5 w-32" />
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)] lg:gap-8">
        <Skeleton className="h-64 w-full rounded-2xl sm:h-80" />
        <Skeleton className="h-72 w-full rounded-2xl sm:h-80 lg:h-[420px]" />
      </div>
    </div>
  );
}
