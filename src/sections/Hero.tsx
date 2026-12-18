import { lazy, type MouseEvent } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useInView } from "@/hooks/useInView";
import GlassChip from "@/components/ui/GlassChip";
import Safe3D from "@/components/three/Safe3D";

// Lazy-load supaya Three.js tidak memperlambat first paint
const HeroScene = lazy(() => import("@/components/three/HeroScene"));

export default function Hero() {
  const [canvasRef, inView] = useInView<HTMLDivElement>();
  const reduce = useReducedMotion();

  // Parallax: tiap layer bergerak dengan kecepatan berbeda → terasa ada kedalaman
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
      {/* Teks raksasa outline di belakang semuanya */}
      <motion.p
        aria-hidden
        style={{ x: bgX }}
        className="text-outline pointer-events-none absolute inset-x-0 bottom-[6%] select-none text-center text-[15vw] leading-none font-black tracking-normal"
      >
        DEVELOPER
      </motion.p>

      <div className="relative mx-auto grid min-h-screen max-w-6xl items-center gap-6 px-6 pt-24 md:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <p className="mb-3 text-sm uppercase tracking-[0.2em] text-muted">Hello, I'm</p>
          <h1 className="text-5xl font-bold tracking-tight md:text-7xl">YourName</h1>
          <p className="mt-6 max-w-md text-lg text-muted">
            iOS developer building apps that feel intelligent, and exploring where mobile, AI, and IoT meet.
          </p>
          <a
            href="#projects"
            className="mt-8 inline-block rounded-full bg-fg px-6 py-3 text-sm font-medium text-bg transition hover:opacity-80"
          >
            Lihat Project
          </a>
        </motion.div>

        {/* Komposisi visual: glow → karakter 3D + objek kaca → label kaca */}
        <div ref={canvasRef} className="relative h-[520px] md:h-[680px]">
          <div className="hero-glow absolute inset-0" />

          <div className="absolute -inset-x-16 -inset-y-12">
            <Safe3D>
              <HeroScene frameloop={inView ? "always" : "never"} />
            </Safe3D>
          </div>

          <motion.div style={{ x: chipX, y: chipY }} className="pointer-events-none absolute inset-0">
            <GlassChip className="left-0 top-[18%]" delay={0.8}>
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              Learner @ Apple Developer Academy
            </GlassChip>
            <GlassChip className="right-0 top-[46%]" delay={1}>
              iOS Developer
            </GlassChip>
            <GlassChip className="bottom-[18%] left-[4%]" delay={1.2}>
              <span className="text-accent">✦</span> Based in Indonesia
            </GlassChip>
          </motion.div>
        </div>
      </div>

      {/* Transisi halus ke section berikutnya */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-bg" />
    </section>
  );
}
