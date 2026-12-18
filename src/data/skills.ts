import type { Skill } from "@/types";

/** Orbit names, from the inner orbit to the outer one. */
export const ORBITS = ["iOS Core", "Exploring", "Web & Tools"] as const;

export const skills: Skill[] = [
  // iOS Core (inner orbit)
  { label: "Swift", name: "Swift", orbit: 0, color: "#ff7a59", description: "Main language for building native iOS apps." },
  { label: "SwiftUI", name: "SwiftUI", orbit: 0, color: "#5ac8fa", description: "Declarative UI for modern, responsive Apple-platform interfaces." },
  { label: "UIKit", name: "UIKit", orbit: 0, color: "#8b74ff", description: "Fine-grained control over views and app lifecycle." },
  { label: "Xcode", name: "Xcode", orbit: 0, color: "#4f8cff", description: "Building, debugging, and shipping iOS apps." },
  // Exploring (middle orbit)
  { label: "AI", name: "AI Integration", orbit: 1, color: "#c084fc", description: "Making apps feel intelligent and responsive." },
  { label: "IoT", name: "IoT", orbit: 1, color: "#34d399", description: "Exploring connected devices that sense, learn, and respond." },
  { label: "Game", name: "Game Development", orbit: 1, color: "#fbbf24", description: "Built a game from scratch, from mechanics to polish." },
  { label: "CBL", name: "Challenge Based Learning", orbit: 1, color: "#f472b6", description: "Start from a real problem, then ideate, prototype, and iterate with a team." },
  // Web & Tools (outer orbit)
  { label: "Web", name: "Web Development", orbit: 2, color: "#60a5fa", description: "End-to-end web and app projects since college." },
  { label: "React", name: "React", orbit: 2, color: "#61dafb", description: "Component-based web UI, like this portfolio." },
  { label: "TypeScript", name: "TypeScript", orbit: 2, color: "#3b82f6", description: "Typed JavaScript for safer, cleaner code." },
  { label: "Git", name: "Git", orbit: 2, color: "#f97355", description: "Version control and team collaboration." },
];
