export interface Project {
  title: string;
  description: string;
  tags: string[];
  link?: string;
  image?: string;
}

export interface Skill {
  /** short label printed on the keyboard key */
  label: string;
  name: string;
  description: string;
}
