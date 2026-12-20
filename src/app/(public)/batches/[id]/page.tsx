import { Suspense } from "react";
import { BatchDetails } from "@/components/batches/batch-details";
import { Skeleton } from "@/components/ui/feedback";

export const metadata = { title: "Batch Details" };

export default function BatchDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <Skeleton className="h-[420px] w-full rounded-2xl" />
        </div>
      }
    >
      <BatchDetails />
    </Suspense>
  );
}
