import { motion } from "motion/react";
import SectionTitle from "@/components/ui/SectionTitle";
import { projects } from "@/data/projects";
import { techLogos } from "@/data/techLogos";
import Icon from "@/components/ui/Icon";
import type { Project } from "@/types";

/** Initials for projects without an app icon, e.g. "Garasi Sewa" → "GS". */
const monogram = (title: string) =>
  title
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

function AppIcon({ p, className }: { p: Project; className: string }) {
  return p.appIcon ? (
    <img src={p.appIcon} alt="" className={`shrink-0 ${className}`} loading="lazy" />
  ) : (
    <span className={`flex shrink-0 items-center justify-center border border-white/10 bg-white/[0.04] font-mono text-muted ${className}`}>
      {monogram(p.title)}
    </span>
  );
}

/** Real artwork from the project, or the app icon shown large when there is none. */
function Media({ p }: { p: Project }) {
  return (
    <figure>
      <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
        {p.media ? (
          <img
            src={p.media.src}
            alt={p.media.alt}
            loading="lazy"
            className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_50%_40%,rgba(120,176,255,0.22),transparent_65%)]">
            <AppIcon p={p} className="h-24 w-24 rounded-[1.6rem] shadow-2xl transition duration-700 group-hover:scale-105" />
          </div>
        )}
      </div>
      <figcaption className="mt-2 text-xs text-muted">{p.media?.caption ?? "App icon · screenshots aren't public yet"}</figcaption>
    </figure>
  );
}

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
            className="group grid items-start gap-8 border-t border-white/10 py-14 md:grid-cols-[minmax(0,1fr)_22rem] md:gap-14"
          >
            <div className="md:order-2">
              <Media p={p} />
            </div>

            <div className="md:order-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
                <AppIcon p={p} className="h-9 w-9 rounded-xl text-[11px]" />
                <span className="whitespace-nowrap text-fg/80">{p.date}</span>
                <span aria-hidden>·</span>
                <span>{p.context}</span>
              </div>

              <h3 className="mt-5 text-3xl font-semibold tracking-tight md:text-4xl">{p.title}</h3>
              <p className="mt-3 max-w-xl text-lg text-muted">{p.summary}</p>

              <p className="mt-8 text-xs uppercase tracking-[0.2em] text-muted">What I did</p>
              <ul className="mt-3 max-w-xl space-y-2.5">
                {p.contributions.map((c) => (
                  <li key={c} className="flex gap-3 text-[15px] leading-relaxed text-fg/85">
                    <span aria-hidden className="mt-[0.75em] h-px w-3 shrink-0 bg-white/30" />
                    {c}
                  </li>
                ))}
              </ul>

              <ul className="mt-6 flex flex-wrap gap-2">
                {p.stack.map((t) => (
                  <li
                    key={t}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-1 text-xs text-muted"
                  >
                    {techLogos[t] && (
                      <Icon svg={techLogos[t].svg} className="h-3.5 w-3.5" style={{ color: techLogos[t].color }} />
                    )}
                    {t}
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                <span className="text-muted">
                  <span className="font-medium text-fg">{p.myCommits}</span> commits by me
                  {p.commitsScope ? ` ${p.commitsScope}` : ""}
                </span>
                {p.links?.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    target="_blank"
                    rel="noreferrer"
                    className="text-fg underline decoration-white/20 underline-offset-4 transition hover:text-accent hover:decoration-accent"
                  >
                    {l.label} ↗
                  </a>
                ))}
                {!p.links?.length && p.note && <span className="text-muted">{p.note}</span>}
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
