import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import SectionTitle from "@/components/ui/SectionTitle";
import SolarSystem from "@/components/ui/SolarSystem";
import { ORBITS, skills } from "@/data/skills";
import type { Skill } from "@/types";

export default function Skills() {
  const [selected, setSelected] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const active = hovered ?? selected;
  const skill = skills[active];

  return (
    <section id="skills" className="mx-auto max-w-6xl px-6 py-32">
      <SectionTitle>Skills</SectionTitle>
      <p className="-mt-6 mb-10 max-w-xl text-muted">
        My stack as a solar system: each orbit is a different part of what I do. Hover or tap a logo to explore.
      </p>

      <div className="grid items-center gap-10 md:grid-cols-[1.2fr_1fr]">
        <div className="relative h-[290px] sm:h-[360px] md:h-[480px]">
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
              <div className="flex items-center gap-4">
                <SkillIcon skill={skill} className="h-14 w-14 rounded-2xl p-3" />
                <div>
                  <p className="text-sm uppercase tracking-[0.2em] text-accent">{ORBITS[skill.orbit]}</p>
                  <h3 className="mt-1 text-3xl font-semibold tracking-tight">{skill.name}</h3>
                </div>
              </div>
              <p className="mt-4 text-lg text-muted">{skill.description}</p>
            </motion.div>
          </AnimatePresence>

          {/* Orbit legend: also lets touch and keyboard users pick a planet */}
          <div className="mt-10 space-y-4">
            {ORBITS.map((orbit, o) => (
              <div key={orbit}>
                <p className="mb-2 text-xs uppercase tracking-[0.2em] text-muted">
                  {orbit}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {skills.map((s, i) =>
                    s.orbit !== o ? null : (
                      <button
                        key={s.name}
                        onClick={() => setSelected(i)}
                        onMouseEnter={() => setHovered(i)}
                        onMouseLeave={() => setHovered(null)}
                        aria-pressed={selected === i}
                        className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs transition ${
                          active === i ? "border-white/30 bg-white/10 text-fg" : "border-white/10 text-muted hover:text-fg"
                        }`}
                      >
                        <SkillIcon skill={s} className="h-4 w-4" bare />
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

/** Skill logo as inline SVG (trusted markup from the icon packages), tinted with the skill color. */
function SkillIcon({ skill, className = "", bare = false }: { skill: Skill; className?: string; bare?: boolean }) {
  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 [&>svg]:h-full [&>svg]:w-full ${bare ? "" : "border border-white/10 bg-white/[0.04]"} ${className}`}
      style={{ color: skill.color, boxShadow: bare ? undefined : `0 0 24px -6px ${skill.color}` }}
      dangerouslySetInnerHTML={{ __html: skill.icon }}
    />
  );
}
