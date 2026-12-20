import type { Project } from "@/types";

/**
 * Projects, newest first. "contributions" should say what I built myself,
 * based on my own commits; keep each one to a single concrete sentence.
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
    appIcon: "/images/projects/beforefire.webp",
    media: {
      src: "/images/projects/beforefire-art.webp",
      alt: "Illustration of a person mounting the BeforeFire sensor above a stove",
      caption: "Illustration from the app's sensor placement guide",
    },
    stack: ["Swift", "SwiftUI", "ESP32", "HomeKit", "MQTT", "Go"],
    myCommits: 56,
    commitsScope: "across the app and firmware repos",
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
    media: {
      src: "/images/projects/garasi-sewa-erd.webp",
      alt: "Part of the Garasi Sewa ER diagram showing the users and rentals tables",
      caption: "Part of the database ER diagram",
    },
    stack: ["PHP", "Laravel", "MariaDB", "Tailwind CSS"],
    myCommits: 75,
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
    appIcon: "/images/projects/rush-cut.webp",
    stack: ["Swift", "SwiftUI", "SwiftData", "AVFoundation", "WhisperKit"],
    myCommits: 104,
    note: "Private repo",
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
    appIcon: "/images/projects/nomad.webp",
    media: {
      src: "/images/projects/nomad-art.webp",
      alt: "Nomad game art: a blocky character jumping between vehicles on a desert road",
      caption: "Game artwork",
    },
    stack: ["Swift", "SpriteKit", "GameplayKit"],
    myCommits: 50,
    links: [{ label: "GitHub", href: "https://github.com/deusgvrl/Nomad" }],
  },
];
