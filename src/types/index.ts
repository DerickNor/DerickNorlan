export interface Project {
  title: string;
  description: string;
  tags: string[];
  link?: string;
  image?: string;
}

export interface Skill {
  /** teks pendek di atas tombol keyboard */
  label: string;
  name: string;
  description: string;
}
