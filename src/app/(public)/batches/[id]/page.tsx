import { Suspense } from "react";
import { BatchDetails } from "@/components/batches/batch-details";
import { Skeleton } from "@/components/ui/feedback";

export const metadata = { title: "Batch Details" };

export default function BatchDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
          <Skeleton className="h-72 w-full rounded-2xl sm:h-96 lg:h-[420px]" />
        </div>
      }
    >
      <BatchDetails />
    </Suspense>
  );
}
