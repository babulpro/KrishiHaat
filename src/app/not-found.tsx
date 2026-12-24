import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-12 sm:py-16">
      <div className="w-full max-w-lg rounded-2xl border border-border bg-surface p-5 text-center shadow-sm sm:p-8">
        <p className="text-sm font-bold uppercase tracking-widest text-forest">Oops!</p>
        <h1 className="mt-3 text-2xl font-bold text-foreground sm:text-3xl">Page not found</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          The page you are looking for may have moved or does not exist.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
          <Link href="/" className="block sm:inline-block">
            <Button className="w-full sm:w-auto">Go home</Button>
          </Link>
          <Link href="/batches" className="block sm:inline-block">
            <Button variant="outline" className="w-full sm:w-auto">Browse batches</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
