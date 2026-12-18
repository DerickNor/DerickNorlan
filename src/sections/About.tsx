import { motion } from "motion/react";
import SectionTitle from "@/components/ui/SectionTitle";

const highlights = [
  { label: "Currently", value: "Learner at Apple Developer Academy" },
  { label: "Building with", value: "Swift · SwiftUI · UIKit" },
  { label: "Exploring", value: "AI × IoT" },
];

export default function About() {
  return (
    <section id="about" className="mx-auto max-w-6xl px-6 py-32">
      <SectionTitle>About</SectionTitle>

      <div className="grid gap-12 md:grid-cols-[1.4fr_1fr]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="space-y-5 text-lg leading-relaxed text-muted"
        >
          <p>
            I started out building web and app projects in college, learning how software comes together{" "}
            <span className="text-fg">end-to-end</span>. Today I'm a Learner at{" "}
            <span className="text-fg">Apple Developer Academy</span>, building with Swift, SwiftUI, and UIKit through
            Challenge Based Learning: start from a real problem, then ideate, prototype, and iterate with a team.
          </p>
          <p>
            I've built a game from scratch and an app with AI integration. Now I'm exploring where{" "}
            <span className="text-fg">mobile, AI, and IoT</span> meet: systems that sense, learn, and respond in the
            real world, not just on a screen.
          </p>
        </motion.div>

        <div className="space-y-3">
          {highlights.map((h, i) => (
            <motion.div
              key={h.label}
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4"
            >
              <p className="text-xs uppercase tracking-[0.2em] text-accent">{h.label}</p>
              <p className="mt-1 text-fg">{h.value}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
