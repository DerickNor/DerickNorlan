import { motion } from "motion/react";
import SectionTitle from "@/components/ui/SectionTitle";
import { projects } from "@/data/projects";

export default function Projects() {
  return (
    <section id="projects" className="mx-auto max-w-6xl px-6 py-32">
      <SectionTitle>Projects</SectionTitle>
      <div className="grid gap-6 md:grid-cols-2">
        {projects.map((p, i) => (
          <motion.a
            key={p.title}
            href={p.link}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            className="group rounded-2xl border border-white/10 p-6 transition hover:border-accent/60"
          >
            <h3 className="text-xl font-medium group-hover:text-accent">{p.title}</h3>
            <p className="mt-2 text-muted">{p.description}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {p.tags.map((t) => (
                <span key={t} className="rounded-full bg-white/5 px-3 py-1 text-xs text-muted">{t}</span>
              ))}
            </div>
          </motion.a>
        ))}
      </div>
    </section>
  );
}
