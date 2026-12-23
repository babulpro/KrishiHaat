"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CalendarDays, MapPin, Scale } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Batch, CropCategory } from "@/lib/types";
import {
  formatBdt,
  formatDate,
  getBatchAvailabilityPercent,
  isBatchSoldOut,
  truncate,
} from "@/lib/utils";

const categoryEmoji: Record<CropCategory, string> = {
  Fruit: "🍎",
  Vegetable: "🥬",
  "Rice & Grain": "🌾",
  Fish: "🐟",
  "Honey & Dairy": "🍯",
  Spice: "🌶️",
};

export function BatchCard({ batch }: { batch: Batch }) {
  const reduceMotion = useReducedMotion();
  const [imageFailed, setImageFailed] = useState(false);
  const soldOut = isBatchSoldOut(batch);
  const availability = getBatchAvailabilityPercent(batch);

  return (
    <motion.article
      whileHover={reduceMotion ? undefined : { y: -6 }}
      transition={{ duration: 0.2 }}
      className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-sm"
    >
      <div className="relative h-44 overflow-hidden bg-emerald-50 sm:h-48">
        {batch.image && !imageFailed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={batch.image}
            alt={batch.title}
            className="h-full w-full object-cover transition duration-300 hover:scale-105"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-emerald-100 to-amber-50 text-6xl">
            {batch.category ? categoryEmoji[batch.category] : "🌱"}
          </div>
        )}

        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          <Badge status={batch.status}>Open</Badge>
          {soldOut ? <Badge status="cancelled">Sold Out</Badge> : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-leaf">
            {batch.cropName}
          </p>
          <p className="text-lg font-extrabold text-forest">
            {formatBdt(batch.pricePerKg)}
            <span className="text-xs font-semibold text-muted"> / kg</span>
          </p>
        </div>

        <h3 className="mt-3 text-base font-bold leading-6 text-foreground">
          {truncate(batch.title, 70)}
        </h3>

        <div className="mt-4 space-y-2.5 text-sm text-muted">
          <p className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-leaf" />
            <span className="min-w-0 break-words">
              {batch.location?.district ?? batch.district ?? "Location not set"}
              {batch.farmName ? ` · ${truncate(batch.farmName, 32)}` : ""}
            </span>
          </p>
          <p className="flex items-start gap-2">
            <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-leaf" />
            <span>Harvest: {formatDate(batch.harvestDate)}</span>
          </p>
          <p className="flex items-start gap-2">
            <Scale className="mt-0.5 h-4 w-4 shrink-0 text-leaf" />
            <span>
              {batch.availableKg} kg available · min {batch.minOrderKg} kg
            </span>
          </p>
        </div>

        <div className="mt-4">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-emerald-100">
            <div
              className="h-full rounded-full bg-leaf"
              style={{ width: `${availability}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs text-muted">
            {availability}% of this batch still available
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
          <span className="min-w-0 flex-1 truncate text-xs text-muted">
            By {batch.operatorName ?? batch.farmName ?? "Verified operator"}
          </span>
          <Link
            href={`/batches/${batch._id}`}
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 text-sm font-bold text-forest hover:underline"
          >
            View Details
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
