const links = ["about", "skills", "projects", "contact"];

export default function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 backdrop-blur-md">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <a href="#" className="font-semibold tracking-tight">Derick Norlan.</a>
        <ul className="flex gap-6 text-sm text-muted">
          {links.map((l) => (
            <li key={l}>
              <a href={`#${l}`} className="capitalize transition hover:text-fg">{l}</a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
