import { lazy, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import SectionTitle from "@/components/ui/SectionTitle";
import { skills } from "@/data/skills";
import { useInView } from "@/hooks/useInView";
import Safe3D from "@/components/three/Safe3D";

const KeyboardScene = lazy(() => import("@/components/three/KeyboardScene"));

export default function Skills() {
  const [selected, setSelected] = useState(0);
  const [canvasRef, inView] = useInView<HTMLDivElement>();
  const skill = skills[selected];

  const goToContact = () => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });

  return (
    <section id="skills" className="mx-auto max-w-6xl px-6 py-32">
      <SectionTitle>Skills</SectionTitle>
      <p className="-mt-6 mb-10 text-muted">Tekan tombol keyboard-nya.</p>

      <div className="grid items-center gap-10 md:grid-cols-[1.4fr_1fr]">
        <div ref={canvasRef} className="h-[380px] md:h-[480px]">
          <Safe3D fallback={<KeyGrid selected={selected} onSelect={setSelected} />}>
            <KeyboardScene
              frameloop={inView ? "always" : "never"}
              skills={skills}
              selected={selected}
              onSelect={setSelected}
              onSpace={goToContact}
            />
          </Safe3D>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={skill.name}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.3 }}
          >
            <p className="text-sm uppercase tracking-[0.2em] text-accent">
              {String(selected + 1).padStart(2, "0")} / {String(skills.length).padStart(2, "0")}
            </p>
            <h3 className="mt-2 text-3xl font-semibold tracking-tight">{skill.name}</h3>
            <p className="mt-4 text-lg text-muted">{skill.description}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

/** Versi 2D keyboard — dipakai kalau WebGL tidak tersedia. */
function KeyGrid({ selected, onSelect }: { selected: number; onSelect: (i: number) => void }) {
  return (
    <div className="grid h-full grid-cols-4 content-center gap-3 rounded-3xl border border-white/10 bg-white/[0.02] p-6">
      {skills.map((s, i) => (
        <button
          key={s.name}
          onClick={() => onSelect(i)}
          className={`h-16 rounded-xl border text-sm font-medium shadow-[0_4px_0_rgba(0,0,0,0.6)] transition active:translate-y-1 active:shadow-none ${
            selected === i ? "border-accent bg-accent text-white" : "border-white/10 bg-[#19191c] text-muted hover:text-fg"
          }`}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}
