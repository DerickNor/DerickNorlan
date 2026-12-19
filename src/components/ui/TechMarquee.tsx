import Icon from "./Icon";
import { skills } from "@/data/skills";

/** Endless strip of skill logos. Pauses on hover; static with reduced motion. */
export default function TechMarquee() {
  const items = [...skills, ...skills]; // two copies so the loop is seamless

  return (
    <div
      aria-label="Technologies I work with"
      className="marquee-mask relative overflow-hidden border-y border-white/5 py-6"
    >
      <ul className="marquee-track flex w-max gap-10">
        {items.map((s, i) => (
          <li key={`${s.name}-${i}`} aria-hidden={i >= skills.length} className="flex items-center gap-2.5 text-sm text-muted">
            <Icon svg={s.icon} className="h-5 w-5" style={{ color: s.color }} />
            {s.name}
          </li>
        ))}
      </ul>
    </div>
  );
}
