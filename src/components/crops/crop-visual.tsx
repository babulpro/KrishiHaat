"use client";

import { useState } from "react";
import { CATEGORY_EMOJI, findCropIcon } from "@/lib/crop-icons";
import type { CropCategory } from "@/lib/types";
import { cn } from "@/lib/utils";

const sizeClasses = {
  sm: "h-10 w-10 text-xl",
  md: "h-14 w-14 text-2xl",
  lg: "h-16 w-16 text-3xl",
} as const;

export function CropVisual({
  name,
  category,
  image,
  size = "md",
  className,
}: {
  name?: string;
  category?: CropCategory;
  image?: string;
  size?: keyof typeof sizeClasses;
  className?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const src = image?.trim();
  const suggestion = findCropIcon(name, category);
  const emoji =
    suggestion?.emoji ?? (category ? CATEGORY_EMOJI[category] : "🌱");

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-gradient-to-br from-emerald-50 to-amber-50",
        sizeClasses[size],
        className,
      )}
    >
      {src && failedSrc !== src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <span aria-hidden="true">{emoji}</span>
      )}
    </div>
  );
}
