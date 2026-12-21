import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*+=<>/";

/**
 * Scrambles `text` into random glyphs and resolves it left to right once
 * `start` is true, like the glyph field. Returns the plain text when the
 * user prefers reduced motion.
 */
export function useDecode(text: string, start: boolean, duration = 700) {
  const reduce = useReducedMotion();
  const animate = start && !reduce;
  const [out, setOut] = useState(text);

  useEffect(() => {
    if (!animate) return;
    const t0 = performance.now();
    let raf = 0;
    const tick = () => {
      const t = performance.now() - t0;
      let done = true;
      const next = [...text]
        .map((ch, i) => {
          const reveal = duration * 0.3 + (i / Math.max(1, text.length - 1)) * duration * 0.7;
          if (ch === " " || t >= reveal) return ch;
          done = false;
          return GLYPHS[(Math.random() * GLYPHS.length) | 0];
        })
        .join("");
      setOut(next);
      if (!done) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, animate, duration]);

  return animate ? out : text;
}
