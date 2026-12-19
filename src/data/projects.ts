import { Brain, Clapperboard, Flame, Gamepad2 } from "lucide-static";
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
    title: "BeforeFire",
    tagline: "A kitchen safety system that warns you about risky conditions before a fire starts.",
    accent: "#ff5a47",
    icon: Flame,
    appIcon: "/images/projects/beforefire.png",
    problem: "Catch dangerous kitchen situations, like an unattended hot stove, early instead of reacting once there is smoke.",
    role: "iOS and IoT developer on a team of five; most commits on the sensor firmware.",
    outcome:
      "ESP32 sensors stream stove heat, air quality, presence, and room conditions; fuzzy rules assess the kitchen, and the app raises critical alarms, Live Activities, and push alerts through a Go backend.",
    stack: ["Swift", "SwiftUI", "ESP32", "MQTT", "Go"],
    links: [{ label: "GitHub", href: "https://github.com/A09Final/BeforeFire" }],
  },
  {
    title: "Nomad",
    tagline: "An isometric iOS game: ride a vehicle and find your line through a moving world.",
    accent: "#e5903f",
    icon: Gamepad2,
    appIcon: "/images/projects/nomad.png",
    problem: "Make a small mobile game feel tactile and readable while keeping the gameplay code data-driven.",
    role: "Game developer and top contributor on a team of five at Apple Developer Academy.",
    outcome:
      "Entity-component-system gameplay with GameplayKit, touch-driven steering, procedural row spawning, and dedicated collision, latch, and launch systems.",
    stack: ["Swift", "SpriteKit", "GameplayKit"],
    links: [{ label: "GitHub", href: "https://github.com/deusgvrl/Nomad" }],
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
