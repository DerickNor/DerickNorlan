import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-static";
import SectionTitle from "@/components/ui/SectionTitle";
import PhoneMockup from "@/components/ui/PhoneMockup";
import BrowserMockup from "@/components/ui/BrowserMockup";
import Icon from "@/components/ui/Icon";
import { projects } from "@/data/projects";

export default function Projects() {
  return (
    <section id="projects" className="mx-auto max-w-6xl px-6 py-32">
      <SectionTitle>Projects</SectionTitle>

      <div className="space-y-10">
        {projects.map((p, i) => {
          const details = [
            { label: "Problem", value: p.problem },
            { label: "Role", value: p.role },
            { label: "Outcome", value: p.outcome },
          ].filter((d) => d.value);
          const flip = i % 2 === 1;

          return (
            <motion.article
              key={p.title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6 }}
              className="relative grid items-center gap-10 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.02] p-8 md:grid-cols-[auto_1fr] md:gap-14 md:p-12"
            >
              {/* accent glow */}
              <div
                className="pointer-events-none absolute -top-32 h-72 w-72 rounded-full blur-3xl"
                style={{ background: `${p.accent}22`, [flip ? "right" : "left"]: "-4rem" }}
              />

              <div className={flip ? "md:order-2" : ""}>
                {p.device === "browser" ? (
                  <BrowserMockup
                    accent={p.accent}
                    image={p.image}
                    icon={p.icon}
                    url={p.previewUrl ?? p.title.toLowerCase()}
                    alt={`${p.title} screenshot`}
                  />
                ) : (
                  <PhoneMockup accent={p.accent} image={p.image} icon={p.icon} appIcon={p.appIcon} alt={`${p.title} screenshot`} />
                )}
              </div>

              <div className={`relative ${flip ? "md:order-1" : ""}`}>
                <p className="text-sm tracking-[0.2em] text-muted">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">{p.title}</h3>
                <p className="mt-3 text-lg text-muted">{p.tagline}</p>

                {details.length > 0 && (
                  <dl className="mt-8 grid gap-5 sm:grid-cols-3">
                    {details.map((d) => (
                      <div key={d.label}>
                        <dt className="text-xs uppercase tracking-[0.2em]" style={{ color: p.accent }}>
                          {d.label}
                        </dt>
                        <dd className="mt-1 text-sm text-fg/90">{d.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}

                {p.stack && p.stack.length > 0 && (
                  <div className="mt-6 flex flex-wrap gap-2">
                    {p.stack.map((t) => (
                      <span key={t} className="rounded-full border border-white/10 px-3 py-1 text-xs text-muted">
                        {t}
                      </span>
                    ))}
                  </div>
                )}

                {p.links && p.links.length > 0 ? (
                  <div className="mt-8 flex flex-wrap gap-3">
                    {p.links.map((l) => (
                      <a
                        key={l.href}
                        href={l.href}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-fg px-4 py-2 text-sm font-medium text-bg transition hover:opacity-80"
                      >
                        {l.label}
                        <Icon svg={ArrowUpRight} className="h-4 w-4" />
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="mt-8 inline-flex rounded-full border border-white/10 px-3 py-1 text-xs text-muted">
                    {p.note ?? "Case study coming soon"}
                  </p>
                )}
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
