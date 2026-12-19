import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export const metadata = {
  title: "Forbidden",
};

export default function ForbiddenPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-background px-6 py-20">
      <div className="max-w-lg text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <ShieldAlert className="h-8 w-8" />
        </div>
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-rose-600">
          403
        </p>
        <h1 className="mt-3 text-3xl font-bold text-foreground sm:text-4xl">
          You do not have access to this page.
        </h1>
        <p className="mt-4 text-base leading-7 text-muted">
          This area belongs to a different KrishiHaat role. Return to your
          dashboard or go back to the home page.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-xl bg-forest px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-forest/90"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
