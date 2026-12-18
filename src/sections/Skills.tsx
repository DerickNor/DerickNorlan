import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import SectionTitle from "@/components/ui/SectionTitle";
import SolarSystem from "@/components/ui/SolarSystem";
import { ORBITS, skills } from "@/data/skills";

export default function Skills() {
  const [selected, setSelected] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const active = hovered ?? selected;
  const skill = skills[active];

  return (
    <section id="skills" className="mx-auto max-w-6xl px-6 py-32">
      <SectionTitle>Skills</SectionTitle>
      <p className="-mt-6 mb-10 max-w-xl text-muted">
        My stack as a solar system: each orbit is a different part of what I do. Hover a planet to explore.
      </p>

      <div className="grid items-center gap-10 md:grid-cols-[1.5fr_1fr]">
        <div className="relative h-[360px] md:h-[480px]">
          <SolarSystem skills={skills} active={active} onHover={setHovered} onSelect={setSelected} />
        </div>

        <div>
          <AnimatePresence mode="wait">
            <motion.div
              key={skill.name}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.25 }}
            >
              <p className="flex items-center gap-2 text-sm uppercase tracking-[0.2em] text-accent">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: skill.color, boxShadow: `0 0 10px ${skill.color}` }} />
                {ORBITS[skill.orbit]}
              </p>
              <h3 className="mt-2 text-3xl font-semibold tracking-tight">{skill.name}</h3>
              <p className="mt-4 text-lg text-muted">{skill.description}</p>
            </motion.div>
          </AnimatePresence>

          {/* Orbit legend: also lets touch and keyboard users pick a planet */}
          <div className="mt-10 space-y-4">
            {ORBITS.map((orbit, o) => (
              <div key={orbit}>
                <p className="mb-2 text-xs uppercase tracking-[0.2em] text-muted">
                  Orbit {o + 1} · {orbit}
                </p>
                <div className="flex flex-wrap gap-2">
                  {skills.map((s, i) =>
                    s.orbit !== o ? null : (
                      <button
                        key={s.name}
                        onClick={() => setSelected(i)}
                        onMouseEnter={() => setHovered(i)}
                        onMouseLeave={() => setHovered(null)}
                        aria-pressed={selected === i}
                        className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition ${
                          active === i ? "border-white/30 bg-white/10 text-fg" : "border-white/10 text-muted hover:text-fg"
                        }`}
                      >
                        <span className="h-1.5 w-1.5 rounded-full" style={{ background: s.color }} />
                        {s.label}
                      </button>
                    ),
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
