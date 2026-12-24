import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export const metadata = {
  title: "Access Restricted",
};

export default function ForbiddenPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-background px-4 py-12 sm:px-6 sm:py-20">
      <div className="w-full max-w-lg text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <ShieldAlert className="h-8 w-8" />
        </div>
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-rose-600">
          Restricted area
        </p>
        <h1 className="mt-3 text-2xl font-bold text-foreground sm:text-4xl">
          You don’t have access to this page.
        </h1>
        <p className="mt-4 text-sm leading-7 text-muted sm:text-base">
          This area belongs to a different KrishiHaat role. Return to your
          dashboard or go back to the home page.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
          <Link
            href="/"
            className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-forest px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-forest/90 sm:w-auto"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
