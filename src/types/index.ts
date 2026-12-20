export interface Project {
  title: string;
  /** one plain sentence about what the app is */
  summary?: string;
  /** where and with whom, e.g. "Apple Developer Academy · team of 5" */
  context?: string;
  /** month it was built, e.g. "Nov 2026" */
  date?: string;
  /** concrete things I built, taken from my commits */
  contributions?: string[];
  /** one-line pitch */
  tagline: string;
  /** used by the filter tabs, e.g. ["iOS", "AI"] */
  categories: string[];
  /** accent color for the card and phone mockup */
  accent: string;
  /** SVG markup shown on the placeholder screen when there is no screenshot or app icon */
  icon: string;
  /** app icon image, shown on the placeholder screen, e.g. "/images/projects/app.png" */
  appIcon?: string;
  /** "phone" for mobile apps (default), "browser" for web apps */
  device?: "phone" | "browser";
  /** address shown in the browser mockup's address bar */
  previewUrl?: string;
  /** portrait screenshot in public/images, e.g. "/images/my-app.png" */
  image?: string;
  /** optional case-study details; empty ones are hidden */
  problem?: string;
  role?: string;
  outcome?: string;
  stack?: string[];
  links?: { label: string; href: string }[];
  /** shown instead of link buttons when there are none, e.g. "Source code is private" */
  note?: string;
}

export interface Skill {
  /** short label shown next to the logo */
  label: string;
  name: string;
  description: string;
  /** orbit index: 0 = iOS Core, 1 = Exploring, 2 = Beyond iOS */
  orbit: 0 | 1 | 2;
  /** brand or accent color */
  color: string;
  /** SVG markup of the logo or icon, drawn with currentColor */
  icon: string;
}
