import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { SmallJeweller } from "./components/SmallJeweller";
import { Platform } from "./components/Platform";
import { TryOpifica } from "./components/TryOpifica";
import { CostComparison } from "./components/CostComparison";
import { Pricing } from "./components/Pricing";
import { FinalCta } from "./components/FinalCta";
import { Footer } from "./components/Footer";

export default function App() {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ivory focus:px-5 focus:py-3 focus:text-obsidian"
      >
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Hero />
        <SmallJeweller />
        <Platform />
        <TryOpifica />
        <CostComparison />
        <Pricing />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
