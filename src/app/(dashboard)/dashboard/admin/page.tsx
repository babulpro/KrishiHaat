import Link from "next/link";

export default function AdminDashboardPage() {
  return (
    <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
      <h1 className="text-2xl font-bold text-foreground">Admin dashboard</h1>
      <p className="mt-2 text-sm text-muted">Manage users, crops, batches, and payments.</p>
      <div className="mt-5 flex gap-3">
        <Link href="/dashboard/admin/users" className="text-sm font-bold text-forest hover:underline">Go to Users →</Link>
      </div>
    </div>
  );
}
