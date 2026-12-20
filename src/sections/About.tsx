import { motion } from "motion/react";
import { GraduationCap, School, Sparkles } from "lucide-static";
import SectionTitle from "@/components/ui/SectionTitle";
import Icon from "@/components/ui/Icon";
import CountUp from "@/components/ui/CountUp";

// Counted from the GitHub repos of the featured projects
const stats = [
  { value: 4, suffix: "", label: "featured projects" },
  { value: 280, suffix: "+", label: "commits across them" },
  { value: 3, suffix: "", label: "team projects" },
];

const timeline = [
  { icon: School, title: "College", text: "Web and app projects outside the Apple ecosystem, built end-to-end." },
  {
    icon: GraduationCap,
    title: "Apple Developer Academy",
    text: "Swift, SwiftUI, and UIKit through Challenge Based Learning. Worked in teams on Nomad, Rush Cut, and BeforeFire.",
  },
  { icon: Sparkles, title: "Now", text: "iOS development, and exploring where mobile, AI, and IoT meet." },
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
            <span className="text-fg">end-to-end</span>. As an alumnus of{" "}
            <span className="text-fg">Apple Developer Academy</span>, I built with Swift, SwiftUI, and UIKit through
            Challenge Based Learning: start from a real problem, then ideate, prototype, and iterate with a team.
          </p>
          <p>
            At the Academy I worked in teams on <span className="text-fg">Nomad</span>, an isometric iOS game,{" "}
            <span className="text-fg">Rush Cut</span>, a video editor built around on-device speech detection, and{" "}
            <span className="text-fg">BeforeFire</span>, a kitchen safety sensor where I wrote the firmware. Now I'm exploring where{" "}
            <span className="text-fg">mobile, AI, and IoT</span> meet: systems that sense, learn, and respond in the
            real world, not just on a screen.
          </p>

          <dl className="grid grid-cols-3 gap-4 border-t border-white/10 pt-8">
            {stats.map((st) => (
              <div key={st.label}>
                <dt className="sr-only">{st.label}</dt>
                <dd className="text-3xl font-semibold tracking-tight text-fg md:text-4xl">
                  <CountUp to={st.value} suffix={st.suffix} />
                </dd>
                <p className="mt-1 text-sm text-muted" aria-hidden>
                  {st.label}
                </p>
              </div>
            ))}
          </dl>
        </motion.div>

        {/* Journey timeline */}
        <ol className="relative space-y-8 border-l border-white/10 pl-8">
          {timeline.map((step, i) => (
            <motion.li
              key={step.title}
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.12 }}
              className="relative"
            >
              <span
                className={`absolute -left-[3.05rem] flex h-9 w-9 items-center justify-center rounded-full border bg-bg ${
                  i === timeline.length - 1 ? "border-accent text-accent shadow-[0_0_20px_-4px_var(--color-accent)]" : "border-white/15 text-muted"
                }`}
              >
                <Icon svg={step.icon} className="h-4 w-4" />
              </span>
              <p className="font-medium text-fg">{step.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">{step.text}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
