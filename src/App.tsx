import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Hero from "@/sections/Hero";
import About from "@/sections/About";
import Skills from "@/sections/Skills";
import Projects from "@/sections/Projects";
import Contact from "@/sections/Contact";
import TechMarquee from "@/components/ui/TechMarquee";
import { useKonami } from "@/hooks/useKonami";

// Konami code: scroll to the hero and make the glyph field burst
const unlock = () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
  setTimeout(() => window.dispatchEvent(new Event("glyph-burst")), 400);
};
import Intro from "@/components/ui/Intro";
import ScrollProgress from "@/components/ui/ScrollProgress";
import CursorGlow from "@/components/ui/CursorGlow";

export default function App() {
  useKonami(unlock);

  return (
    <>
      {/* keyboard users can jump past the navbar */}
      <a
        href="#top"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-fg focus:px-4 focus:py-2 focus:text-sm focus:text-bg"
      >
        Skip to content
      </a>
      <Intro />
      <ScrollProgress />
      <CursorGlow />
      <Navbar />
      <main id="top" tabIndex={-1} className="outline-none">
        <Hero />
        <TechMarquee />
        <About />
        <Skills />
        <Projects />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
