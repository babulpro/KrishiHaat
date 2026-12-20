import Link from "next/link";

export default function OperatorDashboardPage() {
  return (
    <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
      <h1 className="text-2xl font-bold text-foreground">Operator dashboard</h1>
      <p className="mt-2 text-sm text-muted">Create and manage your harvest batches here.</p>
      <div className="mt-5 flex gap-3">
        <Link href="/dashboard/operator/batches" className="text-sm font-bold text-forest hover:underline">Go to My Batches →</Link>
      </div>
    </div>
  );
}
