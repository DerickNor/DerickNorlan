import { motion } from "motion/react";

/** Small mouse icon at the bottom of the hero hinting that the page scrolls. */
export default function ScrollHint() {
  return (
    <motion.a
      href="#about"
      aria-label="Scroll to About"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 2.2, duration: 0.8 }}
      className="absolute bottom-10 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 text-xs uppercase tracking-[0.25em] text-muted transition hover:text-fg md:flex"
    >
      <span className="flex h-9 w-6 justify-center rounded-full border border-white/25 pt-2">
        <span className="h-2 w-1 animate-bounce rounded-full bg-accent" />
      </span>
      Scroll
    </motion.a>
  );
}
