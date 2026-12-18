import { motion } from "motion/react";
import { siGithub } from "simple-icons";
import { Download, Mail } from "lucide-static";
import Icon from "@/components/ui/Icon";
import { profile } from "@/data/profile";

const githubSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="${siGithub.path}"/></svg>`;

export default function Contact() {
  // only show the links that are filled in (see src/data/profile.ts)
  const links = [
    profile.email && { label: "Email me", href: `mailto:${profile.email}`, icon: <Icon svg={Mail} className="h-4 w-4" /> },
    profile.github && { label: "GitHub", href: profile.github, icon: <Icon svg={githubSvg} className="h-4 w-4" /> },
    profile.linkedin && {
      label: "LinkedIn",
      href: profile.linkedin,
      icon: <span className="flex h-4 w-4 items-center justify-center rounded-[3px] bg-current text-[9px] font-bold leading-none"><span className="text-bg">in</span></span>,
    },
    profile.cv && { label: "Download CV", href: profile.cv, icon: <Icon svg={Download} className="h-4 w-4" />, download: true },
  ].filter(Boolean) as { label: string; href: string; icon: React.ReactNode; download?: boolean }[];

  return (
    <section id="contact" className="mx-auto max-w-6xl px-6 py-32">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.02] px-6 py-16 text-center md:px-16 md:py-24"
      >
        <div className="pointer-events-none absolute left-1/2 top-0 h-64 w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/25 blur-3xl" />

        <p className="relative text-sm uppercase tracking-[0.2em] text-accent">Contact</p>
        <h2 className="relative mt-4 text-4xl font-semibold tracking-tight md:text-6xl">
          Let's build something
          <br className="hidden sm:block" /> that feels intelligent.
        </h2>
        <p className="relative mx-auto mt-6 max-w-lg text-lg text-muted">
          Have an idea, a role, or just want to talk about mobile, AI, and IoT? Reach out through any of the links below.
        </p>

        <div className="relative mt-10 flex flex-wrap justify-center gap-3">
          {links.map((l, i) => (
            <a
              key={l.label}
              href={l.href}
              {...(l.download ? { download: true } : { target: "_blank", rel: "noreferrer" })}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium transition ${
                i === 0 ? "bg-fg text-bg hover:opacity-80" : "border border-white/15 text-fg hover:border-white/40"
              }`}
            >
              {l.icon}
              {l.label}
            </a>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
