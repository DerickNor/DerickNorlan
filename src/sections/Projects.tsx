import { motion } from "motion/react";
import SectionTitle from "@/components/ui/SectionTitle";
import { projects } from "@/data/projects";

/** Initials for projects without an app icon, e.g. "Garasi Sewa" → "GS". */
const monogram = (title: string) =>
  title
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

export default function Projects() {
  return (
    <section id="projects" className="mx-auto max-w-6xl px-6 py-32">
      <SectionTitle>Projects</SectionTitle>

      <div className="border-b border-white/10">
        {projects.map((p) => (
          <motion.article
            key={p.title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5 }}
            className="grid gap-6 border-t border-white/10 py-12 md:grid-cols-[13rem_1fr] md:gap-12"
          >
            {/* when, where, and links */}
            <div className="flex items-start gap-4 md:flex-col">
              {p.appIcon ? (
                <img src={p.appIcon} alt="" className="h-14 w-14 shrink-0 rounded-2xl" loading="lazy" />
              ) : (
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] font-mono text-sm text-muted">
                  {monogram(p.title)}
                </span>
              )}
              <div className="space-y-1 text-sm text-muted">
                <p className="text-fg/80">{p.date}</p>
                <p>{p.context}</p>
                {p.links?.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block pt-2 text-fg underline decoration-white/20 underline-offset-4 transition hover:text-accent hover:decoration-accent"
                  >
                    {l.label} ↗
                  </a>
                ))}
                {!p.links?.length && p.note && <p className="pt-2">{p.note}</p>}
              </div>
            </div>

            {/* what it is and what I did */}
            <div>
              <h3 className="text-2xl font-semibold tracking-tight md:text-3xl">{p.title}</h3>
              <p className="mt-2 max-w-2xl text-lg text-muted">{p.summary}</p>

              <p className="mt-8 text-xs uppercase tracking-[0.2em] text-muted">What I did</p>
              <ul className="mt-3 max-w-2xl space-y-2.5">
                {(p.contributions ?? []).map((c) => (
                  <li key={c} className="flex gap-3 text-[15px] leading-relaxed text-fg/85">
                    <span aria-hidden className="mt-[0.75em] h-px w-3 shrink-0 bg-white/30" />
                    {c}
                  </li>
                ))}
              </ul>

              {p.stack && p.stack.length > 0 && <p className="mt-6 text-sm text-muted">{p.stack.join(" · ")}</p>}
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
