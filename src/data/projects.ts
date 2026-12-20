import { Clapperboard, Flame, Gamepad2, Warehouse } from "lucide-static";
import type { Project } from "@/types";

/**
 * Case studies. Add a screenshot (public/images/...), the problem, your role,
 * the outcome, the stack, and links (App Store, TestFlight, GitHub, demo).
 * Anything left out is simply not shown.
 */
export const projects: Project[] = [
  {
    title: "BeforeFire",
    summary: "A kitchen sensor that warns you about an unattended stove before it becomes a fire.",
    context: "Apple Developer Academy · team of 5",
    date: "Nov 2026",
    contributions: [
      "Wrote the ESP32 sensor firmware: a thermal camera over the stove, a calibrated air-quality sensor, and radar presence detection.",
      "Set up the sensor and alarm over Bluetooth Wi-Fi provisioning, and added them to Apple Home with HomeSpan.",
      "Connected the iOS app to the sensors: live readings on the Monitor screen, and linking or disconnecting devices in Settings.",
    ],
    categories: ["iOS", "IoT"],
    tagline: "A kitchen safety system that warns you about risky conditions before a fire starts.",
    accent: "#ff5a47",
    icon: Flame,
    appIcon: "/images/projects/beforefire.webp",
    problem: "Catch dangerous kitchen situations, like an unattended hot stove, early instead of reacting once there is smoke.",
    role: "iOS and IoT developer on a team of five; most commits on the sensor firmware.",
    outcome:
      "ESP32 sensors stream stove heat, air quality, presence, and room conditions; fuzzy rules assess the kitchen, and the app raises critical alarms, Live Activities, and push alerts through a Go backend.",
    stack: ["Swift", "SwiftUI", "ESP32", "MQTT", "Go"],
    links: [{ label: "GitHub", href: "https://github.com/A09Final/BeforeFire" }],
  },
  {
    title: "Garasi Sewa",
    summary: "A garage-rental web app I built on my own for a programming competency exam.",
    context: "Competency exam · solo",
    date: "Nov 2026",
    contributions: [
      "Built the rental flow from booking to payment-proof verification, with garages freed automatically when a rental ends.",
      "Wrote the pricing for daily, monthly, and extended rentals, plus admin reports by month, day, garage type, and renter.",
      "Drew the use-case, class, and ER diagrams, and tested two bookings arriving at the same time.",
    ],
    categories: ["Web"],
    tagline: "A web app for renting vehicle garages by the day or by the month.",
    accent: "#34d399",
    icon: Warehouse,
    device: "browser",
    previewUrl: "localhost:8000",
    problem:
      "Renters need a garage that fits their vehicle, and admins need to verify sign-ups and payments, handle extensions, and see reports.",
    role: "Solo full-stack developer.",
    outcome:
      "A Laravel MVC app with a service layer for pricing, availability, payment verification, and extensions, covered by unit and feature tests.",
    stack: ["PHP", "Laravel", "MariaDB", "Tailwind CSS"],
    links: [{ label: "GitHub", href: "https://github.com/DerickNor/garasi-sewa" }],
  },
  {
    title: "Rush Cut",
    summary: "A video editor that cuts the silence out of raw footage, using Whisper on the phone.",
    context: "Apple Developer Academy · team of 3",
    date: "Jul 2026",
    contributions: [
      "Built the timeline editor: trimming with auto-scroll, zoom to a selected clip, and a 1-second minimum clip length.",
      "Made undo and redo survive app restarts with SwiftData, including the zoom level.",
      "Got playback to a steady 60 fps by generating filmstrip thumbnails ahead of time, and added VoiceOver and Dynamic Type support.",
    ],
    categories: ["iOS", "AI"],
    tagline: "An iOS video editor that auto-trims your footage, keeping only the moments where people speak.",
    accent: "#9b8cff",
    icon: Clapperboard,
    appIcon: "/images/projects/rush-cut.webp",
    problem: "Cutting long raw footage down to the parts that matter means hours of scrubbing through silence.",
    role: "iOS developer on a team of three at Apple Developer Academy.",
    outcome:
      "On-device speech detection with WhisperKit drives a non-destructive auto-trim, plus a timeline editor with undo, audio denoising, background processing, and batch export.",
    stack: ["Swift", "SwiftUI", "AVFoundation", "WhisperKit"],
    note: "Source code is private",
  },
  {
    title: "Nomad",
    summary: "An isometric iOS game about steering, jumping, and latching onto moving vehicles.",
    context: "Apple Developer Academy · team of 5",
    date: "May 2026",
    contributions: [
      "Wrote vehicle spawning and the car speed system, and kept latching in sync with moving cars.",
      "Built the start screen (hold to start), the pause menu with a resume countdown, and the settings overlay.",
      "Made the interactive tutorials for steering, jumping, and latching.",
    ],
    categories: ["iOS", "Game"],
    tagline: "An isometric iOS game: ride a vehicle and find your line through a moving world.",
    accent: "#e5903f",
    icon: Gamepad2,
    appIcon: "/images/projects/nomad.webp",
    problem: "Make a small mobile game feel tactile and readable while keeping the gameplay code data-driven.",
    role: "Game developer and top contributor on a team of five at Apple Developer Academy.",
    outcome:
      "Entity-component-system gameplay with GameplayKit, touch-driven steering, procedural row spawning, and dedicated collision, latch, and launch systems.",
    stack: ["Swift", "SpriteKit", "GameplayKit"],
    links: [{ label: "GitHub", href: "https://github.com/deusgvrl/Nomad" }],
  },
];
