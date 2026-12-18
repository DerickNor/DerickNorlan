import { motion, useReducedMotion } from "motion/react";

interface Props {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

/** Label kaca (glassmorphism) yang melayang — senada dengan objek kaca 3D. */
export default function GlassChip({ children, className = "", delay = 0 }: Props) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1, y: reduce ? 0 : [0, -10, 0] }}
      transition={{
        opacity: { delay, duration: 0.6 },
        scale: { delay, duration: 0.6 },
        y: { delay, duration: 4, repeat: Infinity, ease: "easeInOut" },
      }}
      className={`absolute flex items-center gap-2 whitespace-nowrap rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-sm text-fg shadow-[0_8px_32px_rgba(0,0,0,0.4)] backdrop-blur-md ${className}`}
    >
      {children}
    </motion.div>
  );
}
