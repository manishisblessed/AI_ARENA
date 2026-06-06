import { LandingHeader } from "@/components/marketing/landing-header";
import { HeroSection } from "@/components/marketing/hero-section";
import { LogoCloud } from "@/components/marketing/logo-cloud";
import { FeaturesSection } from "@/components/marketing/features-section";
import { LiveDemoSection } from "@/components/marketing/live-demo-section";
import { PricingSection } from "@/components/marketing/pricing-section";
import { FaqSection } from "@/components/marketing/faq-section";
import { CtaSection } from "@/components/marketing/cta-section";
import { MarketingFooter } from "@/components/marketing/footer";

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-zinc-950">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-violet-900/25 via-zinc-950 to-zinc-950" />
      <div className="pointer-events-none absolute -left-40 top-1/3 h-96 w-96 rounded-full bg-indigo-600/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 top-1/2 h-80 w-80 rounded-full bg-violet-600/10 blur-3xl" />
      <LandingHeader />
      <main>
        <HeroSection />
        <LogoCloud />
        <FeaturesSection />
        <LiveDemoSection />
        <PricingSection />
        <FaqSection />
        <CtaSection />
      </main>
      <MarketingFooter />
    </div>
  );
}
