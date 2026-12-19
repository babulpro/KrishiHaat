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
      className={cn("inline-flex items-center gap-2.5", className)}
      aria-label="KrishiHaat home"
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest text-white shadow-sm">
        <Sprout className="h-5 w-5" />
      </span>
      {showText ? (
        <span className="text-xl font-extrabold tracking-tight text-foreground">
          Krishi<span className="text-leaf">Haat</span>
        </span>
      ) : null}
    </Link>
  );
}
