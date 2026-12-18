export interface Project {
  title: string;
  /** one-line pitch */
  tagline: string;
  /** accent color for the card and phone mockup */
  accent: string;
  /** SVG markup shown on the placeholder phone screen when there is no screenshot */
  icon: string;
  /** portrait screenshot in public/images, e.g. "/images/my-app.png" */
  image?: string;
  /** optional case-study details; empty ones are hidden */
  problem?: string;
  role?: string;
  outcome?: string;
  stack?: string[];
  links?: { label: string; href: string }[];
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
