import { Suspense } from "react";
import { BatchesBrowser } from "@/components/batches/batches-browser";
import { Skeleton } from "@/components/ui/feedback";

export const metadata = { title: "Harvest Batches" };

export default function BatchesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
          <Skeleton className="h-9 w-56 sm:h-10 sm:w-64" />
          <Skeleton className="mt-5 h-24 w-full rounded-2xl sm:mt-6" />
          <div className="mt-6 grid gap-5 sm:mt-8 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 9 }).map((_, i) => (
              <Skeleton key={i} className="h-[380px] rounded-2xl sm:h-[420px]" />
            ))}
          </div>
        </div>
      }
    >
      <BatchesBrowser />
    </Suspense>
  );
}
