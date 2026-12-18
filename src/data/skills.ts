import type { Skill } from "@/types";

/** Orbit names, from the inner orbit to the outer one. */
export const ORBITS = ["iOS Core", "Exploring", "Web & Tools"] as const;

export const skills: Skill[] = [
  // iOS Core (inner orbit)
  { label: "Swift", name: "Swift", planet: { surface: "bands", extra: "moon" }, orbit: 0, color: "#ff7a59", description: "Main language for building native iOS apps." },
  { label: "SwiftUI", name: "SwiftUI", planet: { surface: "bands", extra: "ring" }, orbit: 0, color: "#5ac8fa", description: "Declarative UI for modern, responsive Apple-platform interfaces." },
  { label: "UIKit", name: "UIKit", planet: { surface: "grid" }, orbit: 0, color: "#8b74ff", description: "Fine-grained control over views and app lifecycle." },
  { label: "Xcode", name: "Xcode", planet: { surface: "facets" }, orbit: 0, color: "#4f8cff", description: "Building, debugging, and shipping iOS apps." },
  // Exploring (middle orbit)
  { label: "AI", name: "AI Integration", planet: { surface: "neural", extra: "pulse" }, orbit: 1, color: "#c084fc", description: "Making apps feel intelligent and responsive." },
  { label: "IoT", name: "IoT", planet: { surface: "continents", extra: "satellites" }, orbit: 1, color: "#34d399", description: "Exploring connected devices that sense, learn, and respond." },
  { label: "Game", name: "Game Development", planet: { surface: "pixel" }, orbit: 1, color: "#fbbf24", description: "Built a game from scratch, from mechanics to polish." },
  { label: "CBL", name: "Challenge Based Learning", planet: { surface: "lava" }, orbit: 1, color: "#f472b6", description: "Start from a real problem, then ideate, prototype, and iterate with a team." },
  // Web & Tools (outer orbit)
  { label: "Web", name: "Web Development", planet: { surface: "globe" }, orbit: 2, color: "#60a5fa", description: "End-to-end web and app projects since college." },
  { label: "React", name: "React", planet: { surface: "bands", extra: "atom" }, orbit: 2, color: "#61dafb", description: "Component-based web UI, like this portfolio." },
  { label: "TypeScript", name: "TypeScript", planet: { surface: "craters" }, orbit: 2, color: "#3b82f6", description: "Typed JavaScript for safer, cleaner code." },
  { label: "Git", name: "Git", planet: { surface: "circuit" }, orbit: 2, color: "#f97355", description: "Version control and team collaboration." },
];
