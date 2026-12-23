"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, BadgeCheck, Leaf, Sprout, Truck } from "lucide-react";
import { useLatestBatches } from "@/hooks/use-batches";
import { formatBdt, truncate } from "@/lib/utils";
import type { CropCategory } from "@/lib/types";

const categoryVisuals: Record<CropCategory, { emoji: string; tone: string }> = {
  Fruit: { emoji: "\u{1F96D}", tone: "bg-amber-100 text-amber-900" },
  Vegetable: { emoji: "\u{1F345}", tone: "bg-rose-100 text-rose-900" },
  "Rice & Grain": { emoji: "\u{1F33E}", tone: "bg-yellow-100 text-yellow-900" },
  Fish: { emoji: "\u{1F41F}", tone: "bg-sky-100 text-sky-900" },
  "Honey & Dairy": { emoji: "\u{1F36F}", tone: "bg-amber-100 text-amber-900" },
  Spice: { emoji: "\u{1F336}\u{FE0F}", tone: "bg-orange-100 text-orange-900" },
};

const fallbackVisual = { emoji: "\u{1F331}", tone: "bg-emerald-100 text-forest" };

const promises = [
  {
    icon: BadgeCheck,
    title: "Verified growers",
    description: "Every operator is reviewed before selling.",
  },
  {
    icon: Leaf,
    title: "Seasonal harvests",
    description: "Reserve while crops are still growing.",
  },
  {
    icon: Truck,
    title: "Direct delivery",
    description: "Fresh from the farm to your doorstep.",
  },
];

function fadeUp(delay: number, reduceMotion: boolean | null) {
  if (reduceMotion) return {};

  return {
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay, ease: "easeOut" as const },
  };
}

export function HomeHero() {
  const reduceMotion = useReducedMotion();
  const { data, isLoading, isError } = useLatestBatches();
  const hotBatches = (data?.batches ?? []).slice(0, 3);

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-emerald-50 to-background">
      <div className="pointer-events-none absolute -left-32 top-10 h-72 w-72 rounded-full bg-leaf/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-harvest/10 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-2 lg:items-center lg:gap-12 lg:px-8 lg:py-24">
        <motion.div {...fadeUp(0, reduceMotion)} className="min-w-0">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-surface/80 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-forest sm:text-xs">
            <Sprout className="h-4 w-4 shrink-0" />
            Farm-to-home, the honest way
          </span>

          <h1 className="mt-5 text-3xl font-extrabold leading-[1.12] tracking-tight text-foreground sm:mt-6 sm:text-5xl lg:text-6xl">
            Pre-order this season&apos;s harvest,{" "}
            <span className="text-leaf">straight from the farmer.</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-7 text-muted sm:mt-6 sm:text-lg sm:leading-8">
            Discover fresh batches from verified farmer groups, reserve the
            quantity you need, and receive your harvest shortly after it is
            collected.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap">
            <Link
              href="/batches"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-forest px-6 text-sm font-bold text-white shadow-sm transition hover:bg-forest/90 sm:w-auto"
            >
              Browse Harvests
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/register"
              className="inline-flex h-12 w-full items-center justify-center rounded-xl border border-border bg-surface px-6 text-sm font-bold text-foreground shadow-sm transition hover:bg-background sm:w-auto"
            >
              Sell Your Harvest
            </Link>
          </div>

          <div className="mt-9 grid gap-4 sm:mt-12 sm:grid-cols-3">
            {promises.map((promise) => {
              const Icon = promise.icon;

              return (
                <div key={promise.title} className="flex gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-forest">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-foreground">
                      {promise.title}
                    </p>
                    <p className="mt-1 text-xs leading-5 text-muted">
                      {promise.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        <motion.div
          {...fadeUp(0.15, reduceMotion)}
          className="relative mx-auto w-full min-w-0 max-w-lg"
        >
          <div className="rounded-3xl border border-border bg-surface p-4 shadow-xl sm:rounded-[2rem] sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted">
                  This week&apos;s harvest
                </p>
                <h2 className="mt-1 text-lg font-bold text-foreground sm:text-xl">
                  Fresh from the field
                </h2>
              </div>
              {!isLoading && !isError && hotBatches.length > 0 ? (
                <span className="shrink-0 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                  Open now
                </span>
              ) : null}
            </div>

            <div className="mt-5 space-y-3 sm:mt-6">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, index) => (
                  <div
                    key={index}
                    className="flex animate-pulse items-center gap-4 rounded-2xl border border-border p-3"
                  >
                    <span className="h-12 w-12 shrink-0 rounded-xl bg-emerald-100" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 w-2/3 rounded bg-emerald-100" />
                      <div className="h-2.5 w-1/2 rounded bg-emerald-50" />
                    </div>
                  </div>
                ))
              ) : isError ? (
                <div className="flex min-h-48 items-center justify-center rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted">
                  Could not load open harvests right now. Please try again shortly.
                </div>
              ) : hotBatches.length === 0 ? (
                <div className="flex min-h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-border p-6 text-center">
                  <p className="text-sm font-bold text-foreground">
                    No open harvests right now
                  </p>
                  <p className="mt-1 text-xs leading-5 text-muted">
                    Fresh batches will appear here as soon as operators publish them.
                  </p>
                  <Link
                    href="/batches"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-forest hover:underline"
                  >
                    Browse all batches <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                hotBatches.map((batch) => {
                  const visual = batch.category
                    ? categoryVisuals[batch.category]
                    : fallbackVisual;
                  const district =
                    batch.location?.district ?? batch.district ?? "";

                  return (
                    <Link
                      key={batch._id}
                      href={`/batches/${batch._id}`}
                      className="flex items-center gap-3 rounded-2xl border border-border p-3 transition hover:border-leaf/50 hover:bg-emerald-50/40 sm:gap-4"
                    >
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl sm:h-12 sm:w-12 sm:text-2xl ${visual.tone}`}
                      >
                        {visual.emoji}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-foreground">
                          {truncate(batch.title, 42)}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-muted">
                          {[batch.farmName, district]
                            .filter(Boolean)
                            .join(" \u2022 ") || batch.cropName}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <span className="block text-xs font-bold text-forest">
                          {batch.availableKg} kg left
                        </span>
                        <span className="block text-[11px] text-muted">
                          {formatBdt(batch.pricePerKg)}/kg
                        </span>
                      </div>
                    </Link>
                  );
                })
              )}
            </div>

            <div className="mt-5 flex items-center gap-3 rounded-2xl bg-emerald-50 p-3 sm:mt-6 sm:p-4">
              <Truck className="h-5 w-5 shrink-0 text-forest" />
              <p className="text-sm leading-6 text-forest">
                Your order is delivered after harvest, at its freshest.
              </p>
            </div>
          </div>

          <div className="absolute -bottom-5 -left-5 hidden rounded-2xl bg-harvest px-4 py-3 text-sm font-bold text-[#2b1a00] shadow-lg sm:block">
            Fair prices, always.
          </div>
        </motion.div>
      </div>
    </section>
  );
}
