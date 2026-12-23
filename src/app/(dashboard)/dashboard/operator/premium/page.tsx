"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, Crown, Loader2, ShieldCheck, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/feedback";
import {
  useStartSubscriptionCheckout,
  useSubscriptionStatus,
} from "@/hooks/use-subscription";
import type { SubscriptionPlan } from "@/lib/types";
import { cn, formatDate, formatMoney } from "@/lib/utils";

const PLAN_COPY: Record<
  SubscriptionPlan,
  { name: string; cadence: string; blurb: string; highlight?: boolean }
> = {
  monthly: {
    name: "Monthly",
    cadence: "per month",
    blurb: "Flexible month-to-month billing. Cancel anytime.",
  },
  yearly: {
    name: "Yearly",
    cadence: "per year",
    blurb: "Best value for operators listing batches all year.",
    highlight: true,
  },
};

function PremiumPageContent() {
  const searchParams = useSearchParams();
  const checkoutParam = searchParams.get("checkout");
  const { user } = useAuth();
  const { data, isLoading, isError, refetch } = useSubscriptionStatus();
  const checkoutMut = useStartSubscriptionCheckout();
  const [pollExpired, setPollExpired] = useState(false);

  const isAwaitingActivation =
    checkoutParam === "success" && !data?.isPremium && !pollExpired;

  useEffect(() => {
    if (checkoutParam !== "success") return;
    const timer = window.setTimeout(() => setPollExpired(true), 45_000);
    return () => window.clearTimeout(timer);
  }, [checkoutParam]);

  useEffect(() => {
    if (!isAwaitingActivation) return;
    const interval = window.setInterval(() => {
      void refetch();
    }, 2500);
    return () => window.clearInterval(interval);
  }, [isAwaitingActivation, refetch]);

  const plans = data?.plans;
  const monthlyAmount = plans?.monthly.amount ?? 299;
  const yearlyAmount = plans?.yearly.amount ?? 2999;
  const yearlySavings = Math.max(0, monthlyAmount * 12 - yearlyAmount);
  const canSubscribe = user?.isVerified !== false;

  const startCheckout = (plan: SubscriptionPlan) => {
    checkoutMut.mutate(plan, {
      onSuccess: (result) => {
        window.location.assign(result.url);
      },
      onError: (error: Error) => {
        toast.error(error.message || "Could not start checkout");
      },
    });
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div>
        <Link
          href="/dashboard/operator/batches"
          className="inline-flex min-h-11 items-center text-sm font-semibold text-forest hover:underline"
        >
          &larr; Back to my batches
        </Link>
        <h1 className="mt-2 flex flex-wrap items-center gap-2 text-xl font-bold text-foreground sm:text-2xl">
          Operator Premium
          <Crown className="h-5 w-5 text-leaf" aria-hidden="true" />
        </h1>
        <p className="mt-1 text-sm text-muted">
          Free operators can keep up to 3 active batches at a time. Upgrade for
          unlimited active batches and keep growing your farm business.
        </p>
      </div>

      {checkoutParam === "cancelled" ? (
        <div className="rounded-2xl border border-border bg-surface p-4 text-sm text-muted">
          Checkout was cancelled. You have not been charged. You can upgrade
          whenever you are ready.
        </div>
      ) : null}

      {checkoutParam === "success" && isAwaitingActivation ? (
        <div className="flex items-start gap-3 rounded-2xl border border-leaf/30 bg-leaf/10 p-4 text-sm text-foreground">
          <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-leaf" aria-hidden="true" />
          <p>
            Payment received. We are activating your Premium subscription...
            This page will update automatically.
          </p>
        </div>
      ) : null}

      {checkoutParam === "success" && !data?.isPremium && pollExpired ? (
        <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-foreground">
          We could not confirm the subscription yet. Please refresh the page in a
          moment.
        </div>
      ) : null}

      {isLoading ? (
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-44 w-full rounded-2xl" />
          <Skeleton className="h-44 w-full rounded-2xl lg:col-span-2" />
        </div>
      ) : isError || !data ? (
        <div className="rounded-2xl border border-border bg-surface p-5">
          <p className="font-bold text-foreground">Could not load your plan</p>
          <p className="mt-1 text-sm text-muted">Please try again in a moment.</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      ) : (
        <>
          <Card>
            <CardContent className="flex flex-col gap-4 p-4 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-3">
                <span
                  className={cn(
                    "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl",
                    data.isPremium
                      ? "bg-leaf/15 text-leaf"
                      : "bg-forest/10 text-forest",
                  )}
                >
                  {data.isPremium ? (
                    <Crown className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Sparkles className="h-5 w-5" aria-hidden="true" />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 font-bold text-foreground">
                    {data.isPremium ? "Premium active" : "Free plan"}
                    {data.isPremium ? (
                      <span className="rounded-full bg-leaf px-2.5 py-1 text-xs font-semibold text-white">
                        {data.plan === "yearly" ? "Yearly" : "Monthly"}
                      </span>
                    ) : null}
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {data.activeBatchCount} of{" "}
                    {data.isPremium
                      ? "unlimited"
                      : data.freeActiveBatchLimit}{" "}
                    active batches used.
                  </p>
                  {data.isPremium && data.currentPeriodEnd ? (
                    <p className="mt-1 text-sm text-muted">
                      Current period ends {formatDate(data.currentPeriodEnd)}. Your
                      subscription renews automatically unless cancelled.
                    </p>
                  ) : !data.isPremium && data.status !== "inactive" ? (
                    <p className="mt-1 text-sm text-muted capitalize">
                      Subscription status: {data.status.replace(/_/g, " ")}.
                    </p>
                  ) : null}
                </div>
              </div>
              {!data.isPremium ? (
                <div className="rounded-xl border border-dashed border-border px-4 py-3 text-sm text-muted lg:max-w-xs">
                  Delivered or cancelled batches free up a slot on the Free plan.
                </div>
              ) : null}
            </CardContent>
          </Card>

          {!canSubscribe ? (
            <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-foreground">
              Your operator account is not verified yet. Wait for admin approval
              before subscribing to Premium.
            </div>
          ) : null}

          <div className="grid gap-4 md:grid-cols-2">
            {(["monthly", "yearly"] as SubscriptionPlan[]).map((planKey) => {
              const plan = PLAN_COPY[planKey];
              const amount = planKey === "monthly" ? monthlyAmount : yearlyAmount;
              const pending = checkoutMut.isPending && checkoutMut.variables === planKey;
              const disabled = data.isPremium || !canSubscribe || checkoutMut.isPending;

              return (
                <Card
                  key={planKey}
                  className={cn(
                    "relative overflow-hidden",
                    plan.highlight ? "border-leaf/50" : "",
                  )}
                >
                  {plan.highlight ? (
                    <span className="absolute right-4 top-4 rounded-full bg-leaf px-3 py-1 text-xs font-bold text-white">
                      Best value
                    </span>
                  ) : null}
                  <CardContent className="flex h-full flex-col gap-4 p-5 sm:p-6">
                    <div>
                      <p className="text-sm font-semibold uppercase tracking-wide text-muted">
                        {plan.name}
                      </p>
                      <p className="mt-2 flex flex-wrap items-baseline gap-1.5">
                        <span className="text-3xl font-bold text-foreground">
                          {formatMoney(amount)}
                        </span>
                        <span className="text-sm text-muted">{plan.cadence}</span>
                      </p>
                      <p className="mt-1.5 text-sm text-muted">{plan.blurb}</p>
                      {planKey === "yearly" && yearlySavings > 0 ? (
                        <p className="mt-1 text-sm font-semibold text-leaf">
                          Save {formatMoney(yearlySavings)} per year
                        </p>
                      ) : null}
                    </div>

                    <ul className="space-y-2 text-sm text-foreground">
                      <li className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-leaf" aria-hidden="true" />
                        Unlimited active batches
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-leaf" aria-hidden="true" />
                        All Free plan features included
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-leaf" aria-hidden="true" />
                        Secure recurring billing via Stripe
                      </li>
                    </ul>

                    <div className="mt-auto pt-2">
                      <Button
                        className="w-full"
                        variant={plan.highlight ? "primary" : "outline"}
                        loading={pending}
                        disabled={disabled}
                        onClick={() => startCheckout(planKey)}
                      >
                        {data.isPremium
                          ? "You are already Premium"
                          : `Subscribe ${plan.name.toLowerCase()}`}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-border bg-surface p-4 text-sm text-muted">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-forest" aria-hidden="true" />
            <p>
              Premium unlocks unlimited active batches for verified operators.
              Payments are handled securely by Stripe and renew automatically
              each month or year. Delivered and cancelled batches do not count
              toward the Free plan limit.
            </p>
          </div>
        </>
      )}
    </div>
  );
}

export default function OperatorPremiumPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      }
    >
      <PremiumPageContent />
    </Suspense>
  );
}
