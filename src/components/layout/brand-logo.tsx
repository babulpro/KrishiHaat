import Link from "next/link";
import { Sprout } from "lucide-react";
import { cn } from "@/lib/utils";

export function BrandLogo({
  className,
  showText = true,
}: {
  className?: string;
  showText?: boolean;
}) {
  return (
    <Link
      href="/"
      className={cn("inline-flex min-h-11 items-center gap-2.5", className)}
      aria-label="KrishiHaat home"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-forest text-white shadow-sm sm:h-10 sm:w-10">
        <Sprout className="h-5 w-5" />
      </span>
      {showText ? (
        <span className="whitespace-nowrap font-display text-lg font-extrabold tracking-tight text-foreground sm:text-xl">
          Krishi<span className="text-leaf">Haat</span>
        </span>
      ) : null}
    </Link>
  );
}
