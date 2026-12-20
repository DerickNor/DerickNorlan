export interface Project {
  title: string;
  /** one plain sentence about what the app is */
  summary: string;
  /** where and with whom, e.g. "Apple Developer Academy · team of 5" */
  context: string;
  /** month it was built, e.g. "Nov 2026" */
  date: string;
  /** concrete things I built, taken from my commits */
  contributions: string[];
  stack: string[];
  /** my commits in the project repos (GitHub contributor count) */
  myCommits: number;
  /** what the commit count covers when it spans several repos */
  commitsScope?: string;
  /** app icon image, e.g. "/images/projects/app.webp"; initials are shown when missing */
  appIcon?: string;
  /** real artwork from the project (screenshot, game art, diagram); the app icon is shown large when missing */
  media?: { src: string; alt: string; caption: string };
  links?: { label: string; href: string }[];
  /** shown when there are no links, e.g. "Private repo" */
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
