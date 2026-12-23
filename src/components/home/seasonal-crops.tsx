import { Reveal } from "@/components/home/reveal";
import { cn } from "@/lib/utils";

const crops = [
  {
    name: "Mango",
    season: "April – July",
    emoji: "🥭",
    tone: "from-amber-100 to-orange-50",
  },
  {
    name: "Tomato",
    season: "November – March",
    emoji: "🍅",
    tone: "from-rose-100 to-red-50",
  },
  {
    name: "Rice",
    season: "Harvest season",
    emoji: "🌾",
    tone: "from-yellow-100 to-lime-50",
  },
  {
    name: "Honey",
    season: "Year-round",
    emoji: "🍯",
    tone: "from-amber-100 to-yellow-50",
  },
  {
    name: "Fish",
    season: "Year-round",
    emoji: "🐟",
    tone: "from-sky-100 to-cyan-50",
  },
  {
    name: "Spices",
    season: "Seasonal lots",
    emoji: "🌶️",
    tone: "from-orange-100 to-rose-50",
  },
];

export function SeasonalCrops() {
  return (
    <section className="border-y border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
        <Reveal className="max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-[0.25em] text-leaf">
            Crops in season
          </p>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
            What Bangladesh is harvesting now
          </h2>
          <p className="mt-4 text-sm leading-7 text-muted sm:text-base">
            Seasonal availability changes with each farm and district. Explore
            live batches to see what is open today.
          </p>
        </Reveal>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-4 md:grid-cols-3 lg:grid-cols-6">
          {crops.map((crop, index) => (
            <Reveal key={crop.name} delay={index * 0.05}>
              <div
                className={cn(
                  "flex h-full flex-col items-center rounded-2xl bg-gradient-to-br p-4 text-center sm:p-5",
                  crop.tone,
                )}
              >
                <span className="text-3xl sm:text-4xl" aria-hidden="true">
                  {crop.emoji}
                </span>
                <h3 className="mt-4 text-sm font-bold text-foreground">
                  {crop.name}
                </h3>
                <p className="mt-1 text-xs text-muted">{crop.season}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
