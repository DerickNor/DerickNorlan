import { Brain, Clapperboard, Gamepad2 } from "lucide-static";
import type { Project } from "@/types";

/**
 * Case studies. Add a screenshot (public/images/...), the problem, your role,
 * the outcome, the stack, and links (App Store, TestFlight, GitHub, demo).
 * Anything left out is simply not shown.
 */
export const projects: Project[] = [
  {
    title: "Rush Cut",
    tagline: "An iOS video editor that auto-trims your footage, keeping only the moments where people speak.",
    accent: "#9b8cff",
    icon: Clapperboard,
    appIcon: "/images/projects/rush-cut.png",
    problem: "Cutting long raw footage down to the parts that matter means hours of scrubbing through silence.",
    role: "iOS developer on a team of three at Apple Developer Academy.",
    outcome:
      "On-device speech detection with WhisperKit drives a non-destructive auto-trim, plus a timeline editor with undo, audio denoising, background processing, and batch export.",
    stack: ["Swift", "SwiftUI", "AVFoundation", "WhisperKit"],
  },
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
