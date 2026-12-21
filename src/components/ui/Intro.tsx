import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useDecode } from "@/hooks/useDecode";
import { profile } from "@/data/profile";

const KEY = "intro-seen";

/** Short opening: the name decodes, then the screen lifts away. Once per session, skipped with reduced motion. */
export default function Intro() {
  const [show, setShow] = useState(() => {
    try {
      return !sessionStorage.getItem(KEY) && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch {
      return false;
    }
  });
  const name = useDecode(profile.name, show, 900);

  useEffect(() => {
    if (!show) return;
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {
      /* storage unavailable: the intro just shows again next time */
    }
    const t = setTimeout(() => setShow(false), 1500);
    return () => clearTimeout(t);
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="intro"
          aria-hidden
          exit={{ y: "-100%" }}
          transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-6 bg-bg"
        >
          <p className="font-mono text-2xl tracking-tight text-fg md:text-4xl">{name}</p>
          <motion.span
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.3, ease: "easeInOut" }}
            className="h-px w-40 origin-left bg-gradient-to-r from-accent to-[#22d3ee]"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
