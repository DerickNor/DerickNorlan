import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Hero from "@/sections/Hero";
import About from "@/sections/About";
import Skills from "@/sections/Skills";
import Projects from "@/sections/Projects";
import Contact from "@/sections/Contact";
import Intro from "@/components/ui/Intro";
import ScrollProgress from "@/components/ui/ScrollProgress";

export default function App() {
  return (
    <>
      <Intro />
      <ScrollProgress />
      <Navbar />
      <main id="top">
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
