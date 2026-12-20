import Link from "next/link";
import { CreditCard, Layers, Sprout, Users } from "lucide-react";

const cards = [
  {
    href: "/dashboard/admin/users",
    title: "Users",
    description: "View users and verify or unverify operators.",
    icon: Users,
  },
  {
    href: "/dashboard/admin/crops",
    title: "Crops",
    description: "Create, edit, and deactivate crop catalog entries.",
    icon: Sprout,
  },
  {
    href: "/dashboard/admin/batches",
    title: "Batches",
    description: "Monitor all harvest batches across operators.",
    icon: Layers,
  },
  {
    href: "/dashboard/admin/payments",
    title: "Payments",
    description: "Review Stripe payment records and paid revenue.",
    icon: CreditCard,
  },
];

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-foreground">Admin dashboard</h1>
        <p className="mt-2 text-sm text-muted">
          Manage users, crops, batches, and payments from one place.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className="rounded-2xl border border-border bg-surface p-5 shadow-sm transition hover:border-forest/30 hover:shadow-md"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest/10 text-forest">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-semibold text-foreground">{card.title}</h2>
              <p className="mt-1 text-sm text-muted">{card.description}</p>
              <p className="mt-4 text-sm font-semibold text-forest">Open →</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
