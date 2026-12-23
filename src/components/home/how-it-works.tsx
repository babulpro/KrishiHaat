import { CreditCard, Search, ShoppingBasket, Truck } from "lucide-react";
import { Reveal } from "@/components/home/reveal";

const steps = [
  {
    number: "01",
    icon: Search,
    title: "Browse open harvests",
    description:
      "Filter by crop, district or harvest date to find the right batch for you.",
  },
  {
    number: "02",
    icon: ShoppingBasket,
    title: "Reserve your quantity",
    description:
      "Choose how many kilos you need and add a clear delivery address.",
  },
  {
    number: "03",
    icon: CreditCard,
    title: "Pay securely",
    description:
      "Complete checkout through the secure payment page connected to your order.",
  },
  {
    number: "04",
    icon: Truck,
    title: "Receive after harvest",
    description:
      "The operator dispatches your fresh produce once the crop is collected.",
  },
];

export function HowItWorks() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
      <Reveal className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-leaf">
          How it works
        </p>
        <h2 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
          Four simple steps from field to home
        </h2>
        <p className="mt-4 text-sm leading-7 text-muted sm:text-base">
          KrishiHaat keeps the process clear for buyers and fair for the people
          who grow your food.
        </p>
      </Reveal>

      <div className="mt-8 grid gap-4 sm:mt-12 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
        {steps.map((step, index) => {
          const Icon = step.icon;

          return (
            <Reveal key={step.number} delay={index * 0.08}>
              <div className="h-full rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6">
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-forest">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-sm font-extrabold text-forest/20">
                    {step.number}
                  </span>
                </div>
                <h3 className="mt-5 text-base font-bold text-foreground">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted">
                  {step.description}
                </p>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
