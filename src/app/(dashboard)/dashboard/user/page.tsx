import Link from "next/link";

export default function UserDashboardPage() {
  return (
    <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
      <h1 className="text-2xl font-bold text-foreground">Buyer dashboard</h1>
      <p className="mt-2 text-sm text-muted">Manage your pre-orders and payment history.</p>
      <div className="mt-5 flex gap-3">
        <Link href="/dashboard/user/orders" className="text-sm font-bold text-forest hover:underline">Go to My Orders →</Link>
      </div>
    </div>
  );
}
