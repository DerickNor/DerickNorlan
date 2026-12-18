import { Brain, Gamepad2 } from "lucide-static";
import type { Project } from "@/types";

/**
 * Case studies. Add a screenshot (public/images/...), the problem, your role,
 * the outcome, the stack, and links (App Store, TestFlight, GitHub, demo).
 * Anything left out is simply not shown.
 */
export const projects: Project[] = [
  {
    title: "Game Project",
    tagline: "A game I built from scratch, from core mechanics to polish.",
    accent: "#fbbf24",
    icon: Gamepad2,
  },
  {
    title: "AI-Powered App",
    tagline: "An app with AI integration that feels intelligent and responsive.",
    accent: "#c084fc",
    icon: Brain,
  },
];
