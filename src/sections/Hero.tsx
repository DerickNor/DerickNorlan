import { type MouseEvent } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import GlassChip from "@/components/ui/GlassChip";
import GlyphField from "@/components/ui/GlyphField";
import RotatingRole from "@/components/ui/RotatingRole";
import ScrollHint from "@/components/ui/ScrollHint";

export default function Hero() {
  const reduce = useReducedMotion();

  // Parallax: each layer moves at a different speed to create depth
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 50, damping: 18 });
  const sy = useSpring(my, { stiffness: 50, damping: 18 });
  const bgX = useTransform(sx, (v) => v * -30);
  const chipX = useTransform(sx, (v) => v * 28);
  const chipY = useTransform(sy, (v) => v * 18);

  const onMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width - 0.5) * 2); // -1 … 1
    my.set(((e.clientY - r.top) / r.height - 0.5) * 2);
  };

  return (
    <section onMouseMove={onMouseMove} className="relative overflow-hidden">
      {/* Giant outlined headline behind everything */}
      <motion.p
        aria-hidden
        style={{ x: bgX }}
        className="text-outline pointer-events-none absolute inset-x-0 bottom-[6%] select-none text-center text-[15vw] leading-none font-black tracking-wide"
      >
        DEVELOPER
      </motion.p>

      <div className="relative mx-auto grid min-h-screen max-w-6xl items-center gap-6 px-6 pt-24 md:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          {/* Status badge */}
          <span className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs text-muted backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_8px_var(--color-accent)]" />
            Apple Developer Academy Alumni
          </span>
          <p className="mb-3 text-sm uppercase tracking-[0.2em] text-muted">Hello, I'm</p>
          <h1 className="text-5xl font-bold tracking-tight md:text-7xl">Derick Norlan</h1>
          <p className="mt-6 max-w-md text-lg text-muted">
            iOS developer building apps that feel intelligent, and exploring where mobile, AI, and IoT meet.
          </p>
          <RotatingRole />
          <a
            href="#projects"
            className="mt-8 inline-block rounded-full bg-fg px-6 py-3 text-sm font-medium text-bg transition hover:opacity-80"
          >
            View Projects
          </a>
        </motion.div>

        {/* Visual stack: glow → interactive glyph field → glass chips on opposite corners */}
        <div className="relative h-[520px] md:h-[680px]">
          <div className="hero-glow absolute inset-0" />

          <div className="absolute -inset-x-6 inset-y-6">
            <GlyphField />
          </div>

          <motion.div style={{ x: chipX, y: chipY }} className="pointer-events-none absolute inset-0">
            <GlassChip className="right-0 top-[12%]" delay={0.9}>
              <span className="font-mono text-xs text-accent">{"</>"}</span> iOS Developer
            </GlassChip>
            <GlassChip className="bottom-[12%] left-0" delay={1.1}>
              <span className="text-accent">✦</span> Based in Indonesia
            </GlassChip>
          </motion.div>
        </div>
      </div>

      <ScrollHint />

      {/* Smooth fade into the next section */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-bg" />
    </section>
  );
}
