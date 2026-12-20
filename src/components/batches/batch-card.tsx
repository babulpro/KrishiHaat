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
      <div className="relative h-48 overflow-hidden bg-emerald-50">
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

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3">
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

        <div className="mt-4 space-y-2 text-sm text-muted">
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-leaf" />
            {batch.location?.district ?? batch.district ?? "Location not set"}
            {batch.farmName ? ` · ${truncate(batch.farmName, 32)}` : ""}
          </p>
          <p className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 shrink-0 text-leaf" />
            Harvest: {formatDate(batch.harvestDate)}
          </p>
          <p className="flex items-center gap-2">
            <Scale className="h-4 w-4 shrink-0 text-leaf" />
            {batch.availableKg} kg available · min {batch.minOrderKg} kg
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
          <span className="text-xs text-muted">
            By {batch.operatorName ?? batch.farmName ?? "Verified operator"}
          </span>
          <Link
            href={`/batches/${batch._id}`}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-forest hover:underline"
          >
            View Details
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
