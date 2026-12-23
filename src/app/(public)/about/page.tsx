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
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:space-y-12 sm:px-6 sm:py-14 lg:px-8">
      <div className="max-w-3xl">
        <div className="flex items-center gap-2 text-sm font-semibold text-forest">
          <Leaf className="h-4 w-4 shrink-0" />
          Farm-to-home, simplified
        </div>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          About KrishiHaat
        </h1>
        <p className="mt-4 text-sm leading-7 text-muted sm:text-base">
          KrishiHaat connects buyers directly with verified farm operators. Pre-order a harvest batch before it is collected, pay securely with Stripe, and receive fresh produce after harvest.
        </p>
      </div>

      <div>
        <h2 className="text-xl font-bold text-foreground sm:text-2xl">How it works</h2>
        <div className="mt-4 grid gap-4 sm:mt-5 md:grid-cols-2">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div key={step.title} className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6">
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
        <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
          <h3 className="font-bold text-foreground">For buyers</h3>
          <p className="mt-2 text-sm leading-6 text-muted">Browse batches, ask the AI assistant, pre-order, and follow payment status.</p>
          <Link href="/batches" className="mt-3 inline-flex min-h-11 items-center text-sm font-bold text-forest hover:underline">Browse batches →</Link>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
          <h3 className="font-bold text-foreground">For operators</h3>
          <p className="mt-2 text-sm leading-6 text-muted">After admin verification, publish batches and manage orders from your dashboard.</p>
          <Link href="/register" className="mt-3 inline-flex min-h-11 items-center text-sm font-bold text-forest hover:underline">Join as operator →</Link>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
          <h3 className="font-bold text-foreground">For admins</h3>
          <p className="mt-2 text-sm leading-6 text-muted">Verify operators, maintain the crop catalog, and monitor batches and payments.</p>
        </div>
      </div>

      <div className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-forest px-5 py-7 text-white sm:flex-row sm:items-center sm:px-6 sm:py-8">
        <div>
          <h2 className="text-xl font-bold">Ready to pre-order?</h2>
          <p className="mt-1 text-sm text-white/80">See what is being harvested right now.</p>
        </div>
        <Link href="/batches" className="block w-full sm:w-auto">
          <Button variant="secondary" className="w-full sm:w-auto">Explore harvests</Button>
        </Link>
      </div>
    </div>
  );
}
