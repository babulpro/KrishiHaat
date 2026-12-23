"use client";

import Link from "next/link";
import { Crown, Sparkles } from "lucide-react";
import { useSubscriptionStatus } from "@/hooks/use-subscription";
import { cn } from "@/lib/utils";

export function PremiumUsageBanner({ className }: { className?: string }) {
  const { data, isLoading, isError } = useSubscriptionStatus();

  if (isLoading || isError || !data) return null;

  const limit = data.freeActiveBatchLimit;
  const remaining = data.activeBatchRemaining;

  if (data.isPremium) {
    return (
      <div
        className={cn(
          "flex flex-col gap-3 rounded-2xl border border-leaf/30 bg-leaf/10 p-4 sm:flex-row sm:items-center sm:justify-between",
          className,
        )}
      >
        <div className="flex items-start gap-3">
          <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-leaf/15 text-leaf">
            <Crown className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="flex flex-wrap items-center gap-2 font-bold text-foreground">
              Premium operator
              <span className="rounded-full bg-leaf px-2.5 py-0.5 text-xs font-semibold text-white">
                {data.plan === "yearly" ? "Yearly" : "Monthly"}
              </span>
            </p>
            <p className="mt-0.5 text-sm text-muted">
              Unlimited active batches. {data.activeBatchCount} active right now.
            </p>
          </div>
        </div>
        <Link
          href="/dashboard/operator/premium"
          className="inline-flex min-h-11 items-center justify-center text-sm font-bold text-forest hover:underline sm:shrink-0"
        >
          Manage plan
        </Link>
      </div>
    );
  }

  const atLimit = remaining === 0;

  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between",
        atLimit
          ? "border-amber-500/40 bg-amber-500/10"
          : "border-border bg-surface",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
            atLimit
              ? "bg-amber-500/15 text-amber-600"
              : "bg-forest/10 text-forest",
          )}
        >
          <Sparkles className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <p className="font-bold text-foreground">
            {atLimit ? "Free batch limit reached" : "Free plan"}
          </p>
          <p className="mt-0.5 text-sm text-muted">
            {data.activeBatchCount} of {limit} active batches used.
            {atLimit
              ? " Upgrade to Premium to create more batches."
              : " Delivered or cancelled batches free up a slot."}
          </p>
        </div>
      </div>
      <Link
        href="/dashboard/operator/premium"
        className="inline-flex min-h-11 items-center justify-center rounded-xl bg-forest px-4 text-sm font-semibold text-white transition-colors hover:bg-forest/90 sm:shrink-0"
      >
        {atLimit ? "Upgrade to Premium" : "View Premium"}
      </Link>
    </div>
  );
}
