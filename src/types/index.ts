export interface Project {
  title: string;
  description: string;
  tags: string[];
  link?: string;
  image?: string;
}

export interface Skill {
  /** short label shown next to the logo */
  label: string;
  name: string;
  description: string;
  /** orbit index: 0 = iOS Core, 1 = Exploring, 2 = Web & Tools */
  orbit: 0 | 1 | 2;
  /** brand or accent color */
  color: string;
  /** SVG markup of the logo or icon, drawn with currentColor */
  icon: string;
}
