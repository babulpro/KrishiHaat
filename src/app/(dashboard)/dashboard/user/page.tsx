import Link from "next/link";

export default function UserDashboardPage() {
  return (
    <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-6">
      <h1 className="text-xl font-bold text-foreground sm:text-2xl">Buyer dashboard</h1>
      <p className="mt-2 text-sm text-muted">Manage your pre-orders and payment history.</p>
      <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:gap-3">
        <Link href="/dashboard/user/orders" className="inline-flex h-11 items-center justify-center rounded-xl border border-border px-4 text-sm font-bold text-forest hover:bg-background sm:h-auto sm:border-0 sm:px-0 sm:hover:bg-transparent sm:hover:underline">Go to My Orders →</Link>
        <Link href="/dashboard/user/payments" className="inline-flex h-11 items-center justify-center rounded-xl border border-border px-4 text-sm font-bold text-forest hover:bg-background sm:h-auto sm:border-0 sm:px-0 sm:hover:bg-transparent sm:hover:underline">View payments →</Link>
      </div>
    </div>
  );
}
