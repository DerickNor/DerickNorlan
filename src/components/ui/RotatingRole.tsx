import { useEffect, useState } from "react";
import { useDecode } from "@/hooks/useDecode";

const ROLES = ["building iOS apps with SwiftUI", "exploring AI × IoT", "turning ideas into shipped apps"];

/** A terminal-style line that decodes into a new role every few seconds. */
export default function RotatingRole() {
  const [i, setI] = useState(0);
  const text = useDecode(ROLES[i], true, 600);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((n) => (n + 1) % ROLES.length), 3200);
    return () => clearInterval(id);
  }, []);

  return (
    <p className="mt-4 font-mono text-sm text-muted" aria-label={`Currently ${ROLES[i]}`}>
      <span className="text-accent">›</span> currently <span className="text-fg">{text}</span>
      <span className="ml-0.5 inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-accent/80" aria-hidden />
    </p>
  );
}
