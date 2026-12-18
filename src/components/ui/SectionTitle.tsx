import { useRef } from "react";
import { motion, useInView } from "motion/react";
import { useDecode } from "@/hooks/useDecode";

/** Section heading that fades in and decodes its text, like the hero glyph field. */
export default function SectionTitle({ children }: { children: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const text = useDecode(children, inView);

  return (
    <motion.h2
      ref={ref}
      aria-label={children}
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.6 }}
      className="mb-10 text-3xl font-semibold tracking-tight md:text-4xl"
    >
      <span aria-hidden>{text}</span>
    </motion.h2>
  );
}
