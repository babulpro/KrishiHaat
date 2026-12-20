import Link from "next/link";
import { BadgeCheck, CreditCard, Leaf, Sprout, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = { title: "About" };

const steps = [
  {
    icon: Sprout,
    title: "Operators list harvests",
    description: "Verified farmer groups publish open batches with harvest date, quantity, price, and delivery details.",
  },
  {
    icon: Users,
    title: "Buyers pre-order",
    description: "Browse open batches, choose a quantity above the minimum, and place a pre-order.",
  },
  {
    icon: CreditCard,
    title: "Stripe checkout",
    description: "Payment is handled by Stripe. The server webhook confirms the order, so payment status stays accurate.",
  },
  {
    icon: BadgeCheck,
    title: "Delivery after harvest",
    description: "Operators dispatch and deliver the batch; buyers can track orders and payment history in the dashboard.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <div className="flex items-center gap-2 text-sm font-semibold text-forest">
          <Leaf className="h-4 w-4" />
          Farm-to-home, simplified
        </div>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-foreground">
          About KrishiHaat
        </h1>
        <p className="mt-4 text-base leading-7 text-muted">
          KrishiHaat connects buyers directly with verified farm operators. Pre-order a harvest batch before it is collected, pay securely with Stripe, and receive fresh produce after harvest.
        </p>
      </div>

      <div>
        <h2 className="text-2xl font-bold text-foreground">How it works</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div key={step.title} className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest/10 text-forest">
                  <Icon className="h-5 w-5" />
                </div>
                <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted">Step {index + 1}</p>
                <h3 className="mt-1 text-lg font-bold text-foreground">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{step.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-border bg-surface p-6">
          <h3 className="font-bold text-foreground">For buyers</h3>
          <p className="mt-2 text-sm leading-6 text-muted">Browse batches, ask the AI assistant, pre-order, and follow payment status.</p>
          <Link href="/batches" className="mt-4 inline-flex text-sm font-bold text-forest hover:underline">Browse batches →</Link>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-6">
          <h3 className="font-bold text-foreground">For operators</h3>
          <p className="mt-2 text-sm leading-6 text-muted">After admin verification, publish batches and manage orders from your dashboard.</p>
          <Link href="/register" className="mt-4 inline-flex text-sm font-bold text-forest hover:underline">Join as operator →</Link>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-6">
          <h3 className="font-bold text-foreground">For admins</h3>
          <p className="mt-2 text-sm leading-6 text-muted">Verify operators, maintain the crop catalog, and monitor batches and payments.</p>
        </div>
      </div>

      <div className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-forest px-6 py-8 text-white sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold">Ready to pre-order?</h2>
          <p className="mt-1 text-sm text-white/80">See what is being harvested right now.</p>
        </div>
        <Link href="/batches">
          <Button variant="secondary">Explore harvests</Button>
        </Link>
      </div>
    </div>
  );
}
