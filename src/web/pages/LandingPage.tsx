import { LandingHero } from "../features/landing/LandingHero";
import { LandingNav } from "../features/landing/LandingNav";
import { LandingPlansFaq } from "../features/landing/LandingPlansFaq";
import { LandingSalaoConta } from "../features/landing/LandingSalaoConta";
import { LandingTempos } from "../features/landing/LandingTempos";
import { useReveal } from "../lib/motion";

export function LandingPage() {
  useReveal("[data-reveal]");

  return (
    <div className="az-landing">
      <LandingNav />
      <main id="conteudo">
        <LandingHero />
        <LandingTempos />
        <LandingSalaoConta />
        <LandingPlansFaq />
      </main>
    </div>
  );
}
