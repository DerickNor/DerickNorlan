# Derick Norlan — Portfolio

[![CI](https://github.com/DerickNor/DerickNorlan/actions/workflows/ci.yml/badge.svg)](https://github.com/DerickNor/DerickNorlan/actions/workflows/ci.yml)

Minimalist personal portfolio for an iOS developer and Apple Developer Academy alumnus exploring mobile, AI, and IoT.

## Features

- **Interactive glyph field (hero)**: shifting blue monospace characters with falling light trails, a mouse lens that enlarges and pushes glyphs outward, glyphs that fly out of the screen, and several hidden words (SWIFTUI, UIKIT, AI × IoT, ...) decoding at once
- **Skills solar system**: skill logos orbit an "iOS" sun as glass badges on three tilted orbits (iOS Core, Exploring, Beyond iOS). Hover a logo to slow the system and see its details; the orbit legend also works for touch and keyboard users
- **Projects**: newest first, each with real artwork from the project (game art, an app illustration, an ER diagram), a one-line summary, what I built (taken from my own commits), my commit count, the stack with logos, and links
- **About timeline** and a **contact card** whose links (email, GitHub, LinkedIn, CV) come from `src/data/profile.ts`
- **Motion**: a short decoding intro, section titles that decode on scroll, a scroll progress bar, a cursor glow, parallax glass chips, and support for `prefers-reduced-motion`
- **Mobile friendly**: a menu button on small screens and a solar system that scales down cleanly
- **No WebGL required**: both visuals are drawn with Canvas 2D, so they work even with hardware acceleration turned off, and they pause while off screen

## Featured projects

| Project | What it is | Built with |
| --- | --- | --- |
| Rush Cut | iOS video editor that auto-trims footage to the spoken parts | Swift, SwiftUI, AVFoundation, WhisperKit |
| [BeforeFire](https://github.com/A09Final/BeforeFire) | Kitchen fire-prevention system with IoT sensors | Swift, SwiftUI, ESP32, MQTT, Go |
| [Nomad](https://github.com/deusgvrl/Nomad) | Isometric iOS game | Swift, SpriteKit, GameplayKit |
| [Garasi Sewa](https://github.com/DerickNor/garasi-sewa) | Garage-rental web app | PHP, Laravel, MariaDB |

## Tech stack

| Area      | Tools                      |
| --------- | -------------------------- |
| Framework | React 19, TypeScript, Vite |
| Styling   | Tailwind CSS v4            |
| Animation | Motion, Canvas 2D          |
| Icons     | Simple Icons, Lucide       |
| Font      | Inter (self-hosted)        |
| Quality   | ESLint, GitHub Actions     |

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
npm run lint       # ESLint
npm run typecheck  # TypeScript, no output
npm run build      # typecheck + production build in dist/
```

Every push to `main` and every pull request runs lint, typecheck, and build on GitHub Actions (`.github/workflows/ci.yml`).

## Project structure

```
src/
├── components/
│   ├── layout/   # Navbar, Footer
│   └── ui/       # GlyphField, SolarSystem, Intro, CountUp, ...
├── sections/     # Hero, About, Skills, Projects, Contact
├── data/         # Content: profile.ts, projects.ts, skills.ts
├── hooks/        # useDecode
├── lib/
├── styles/       # globals.css (theme tokens)
└── types/
```

To update content, edit the files in `src/data/`: your links in `profile.ts`, case studies in `projects.ts`, and skills in `skills.ts`.

## Credits

- Brand logos from [Simple Icons](https://simpleicons.org) (CC0). All trademarks belong to their respective owners.
- Generic icons (for skills without an official logo) from [Lucide](https://lucide.dev) (ISC).
