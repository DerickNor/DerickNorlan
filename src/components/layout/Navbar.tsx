import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-static";
import Icon from "@/components/ui/Icon";
import { profile } from "@/data/profile";

const links = ["about", "skills", "projects", "contact"];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 backdrop-blur-md">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <a href="#top" className="whitespace-nowrap font-semibold tracking-tight" onClick={() => setOpen(false)}>
          {profile.name}.
        </a>

        <ul className="hidden gap-6 text-sm text-muted sm:flex">
          {links.map((l) => (
            <li key={l}>
              <a href={`#${l}`} className="capitalize transition hover:text-fg">
                {l}
              </a>
            </li>
          ))}
        </ul>

        {/* mobile menu toggle */}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-fg sm:hidden"
        >
          <Icon svg={open ? X : Menu} className="h-4 w-4" />
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="mx-6 mb-4 overflow-hidden rounded-2xl border border-white/10 bg-bg/95 p-2 sm:hidden"
          >
            {links.map((l) => (
              <li key={l}>
                <a
                  href={`#${l}`}
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-4 py-3 capitalize text-muted transition hover:bg-white/5 hover:text-fg"
                >
                  {l}
                </a>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  );
}
