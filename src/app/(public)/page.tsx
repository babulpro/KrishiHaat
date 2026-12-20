import { FinalCta } from "@/components/home/final-cta";
import { HomeHero } from "@/components/home/home-hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { LatestBatches } from "@/components/home/latest-batches";
import { SeasonalCrops } from "@/components/home/seasonal-crops";

export default function Home() {
  return (
    <>
      <HomeHero />
      <HowItWorks />
      <LatestBatches />
      <SeasonalCrops />
      <FinalCta />
    </>
  );
}
