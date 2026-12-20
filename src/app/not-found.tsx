import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg rounded-2xl border border-border bg-surface p-8 text-center shadow-sm">
        <p className="text-sm font-bold uppercase tracking-widest text-forest">404</p>
        <h1 className="mt-3 text-3xl font-bold text-foreground">Page not found</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          The page you are looking for may have moved or does not exist.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/">
            <Button>Go home</Button>
          </Link>
          <Link href="/batches">
            <Button variant="outline">Browse batches</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
