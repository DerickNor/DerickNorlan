import { profile } from "@/data/profile";

export default function Footer() {
  return (
    <footer className="border-t border-white/10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 py-8 text-sm text-muted sm:flex-row">
        <p>
          © {new Date().getFullYear()} {profile.name}
        </p>
        <div className="flex gap-6">
          {profile.github && (
            <a href={profile.github} target="_blank" rel="noreferrer" className="transition hover:text-fg">
              GitHub
            </a>
          )}
          {profile.linkedin && (
            <a href={profile.linkedin} target="_blank" rel="noreferrer" className="transition hover:text-fg">
              LinkedIn
            </a>
          )}
          <a href="#top" className="transition hover:text-fg">
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
