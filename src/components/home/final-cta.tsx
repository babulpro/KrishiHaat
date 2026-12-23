import Link from "next/link";
import { ArrowRight, Sprout } from "lucide-react";
import { Reveal } from "@/components/home/reveal";

export function FinalCta() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl bg-forest px-5 py-10 text-center text-white sm:px-12 sm:py-14">
          <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-leaf/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-harvest/20 blur-3xl" />

          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-100">
              <Sprout className="h-4 w-4" />
              Grow together
            </span>

            <h2 className="mx-auto mt-5 max-w-3xl text-2xl font-bold tracking-tight sm:text-4xl">
              Fresh produce, fair prices, closer communities.
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-emerald-100/80 sm:text-base">
              Whether you are buying for your home or growing for a living,
              KrishiHaat gives you a direct, transparent place to trade.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:justify-center">
              <Link
                href="/batches"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-bold text-[#14532d] transition hover:bg-[#f0fdf4] sm:w-auto"
              >
                Browse Harvests
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/register"
                className="inline-flex h-12 w-full items-center justify-center rounded-xl border border-white/25 px-6 text-sm font-bold text-white transition hover:bg-white/10 sm:w-auto"
              >
                Join as an Operator
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
