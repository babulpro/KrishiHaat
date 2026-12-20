import { Suspense } from "react";
import { BatchesBrowser } from "@/components/batches/batches-browser";
import { Skeleton } from "@/components/ui/feedback";

export const metadata = { title: "Harvest Batches" };

export default function BatchesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="mt-6 h-24 w-full rounded-2xl" />
          <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 9 }).map((_, i) => (
              <Skeleton key={i} className="h-[420px] rounded-2xl" />
            ))}
          </div>
        </div>
      }
    >
      <BatchesBrowser />
    </Suspense>
  );
}
