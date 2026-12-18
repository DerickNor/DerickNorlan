export interface Project {
  title: string;
  description: string;
  tags: string[];
  link?: string;
  image?: string;
}

/** Procedural surface painted on a skill planet. */
export type PlanetSurface = "bands" | "grid" | "facets" | "neural" | "continents" | "globe" | "pixel" | "lava" | "craters" | "circuit";
/** Decoration drawn around a skill planet. */
export type PlanetExtra = "ring" | "moon" | "atom" | "satellites" | "pulse";

export interface Skill {
  /** short label shown next to the planet */
  label: string;
  name: string;
  description: string;
  /** orbit index: 0 = iOS Core, 1 = Exploring, 2 = Web & Tools */
  orbit: 0 | 1 | 2;
  /** planet color */
  color: string;
  /** planet look */
  planet: { surface: PlanetSurface; extra?: PlanetExtra };
}
