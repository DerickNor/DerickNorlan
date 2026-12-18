import { siFlutter, siGit, siHtml5, siPhp, siReact, siSwift, siTypescript, siXcode, type SimpleIcon } from "simple-icons";
import { AppWindow, Brain, Cpu, Gamepad2, Layers, Lightbulb } from "lucide-static";
import type { Skill } from "@/types";

/** Orbit names, from the inner orbit to the outer one. */
export const ORBITS = ["iOS Core", "Exploring", "Beyond iOS"] as const;

/** Brand logo from Simple Icons (CC0), as SVG drawn with currentColor. */
const brand = (icon: SimpleIcon) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="96" height="96" fill="currentColor"><path d="${icon.path}"/></svg>`;

/** Generic Lucide icon (ISC), for skills without an official logo. Scaled up so it stays sharp on canvas. */
const generic = (svg: string) => svg.replace('width="24"', 'width="96"').replace('height="24"', 'height="96"');

const hex = (icon: SimpleIcon) => `#${icon.hex}`;

export const skills: Skill[] = [
  // iOS Core (inner orbit)
  { label: "Swift", name: "Swift", orbit: 0, color: hex(siSwift), icon: brand(siSwift), description: "Main language for building native iOS apps." },
  { label: "SwiftUI", name: "SwiftUI", orbit: 0, color: "#5ac8fa", icon: generic(Layers), description: "Declarative UI for modern, responsive Apple-platform interfaces." },
  { label: "UIKit", name: "UIKit", orbit: 0, color: "#8b74ff", icon: generic(AppWindow), description: "Fine-grained control over views and app lifecycle." },
  { label: "Xcode", name: "Xcode", orbit: 0, color: hex(siXcode), icon: brand(siXcode), description: "Building, debugging, and shipping iOS apps." },
  // Exploring (middle orbit)
  { label: "AI", name: "AI Integration", orbit: 1, color: "#c084fc", icon: generic(Brain), description: "Making apps feel intelligent and responsive." },
  { label: "IoT", name: "IoT", orbit: 1, color: "#34d399", icon: generic(Cpu), description: "Exploring connected devices that sense, learn, and respond." },
  { label: "Game", name: "Game Development", orbit: 1, color: "#fbbf24", icon: generic(Gamepad2), description: "Built a game from scratch, from mechanics to polish." },
  { label: "CBL", name: "Challenge Based Learning", orbit: 1, color: "#f472b6", icon: generic(Lightbulb), description: "Start from a real problem, then ideate, prototype, and iterate with a team." },
  // Beyond iOS (outer orbit)
  { label: "Flutter", name: "Flutter", orbit: 2, color: "#54c5f8", icon: brand(siFlutter), description: "Cross-platform mobile apps from a single codebase." },
  { label: "Web", name: "Web Development", orbit: 2, color: hex(siHtml5), icon: brand(siHtml5), description: "End-to-end web and app projects since college." },
  { label: "React", name: "React", orbit: 2, color: hex(siReact), icon: brand(siReact), description: "Component-based web UI, like this portfolio." },
  { label: "PHP", name: "PHP", orbit: 2, color: hex(siPhp), icon: brand(siPhp), description: "Server-side web development and backends." },
  { label: "TypeScript", name: "TypeScript", orbit: 2, color: hex(siTypescript), icon: brand(siTypescript), description: "Typed JavaScript for safer, cleaner code." },
  { label: "Git", name: "Git", orbit: 2, color: hex(siGit), icon: brand(siGit), description: "Version control and team collaboration." },
];
