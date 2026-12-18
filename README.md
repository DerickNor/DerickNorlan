# Derick Norlan — Portfolio

Minimalist personal portfolio for an iOS developer and Apple Developer Academy alumnus exploring mobile, AI, and IoT.

## Features

- **Interactive glyph field (hero)**: shifting purple monospace characters with falling light trails, a mouse lens that enlarges and pushes glyphs outward, glyphs that fly out of the screen, and several hidden words (SWIFTUI, UIKIT, AI × IoT, ...) decoding at once
- **Skills solar system**: skill logos orbit an "iOS" sun as glass badges on three tilted orbits (iOS Core, Exploring, Web & Tools). Hover a logo to slow the system and see its details; the orbit legend also works for touch and keyboard users
- **Motion**: parallax glass chips, scroll-reveal animations, and support for `prefers-reduced-motion`
- **No WebGL required**: both visuals are drawn with Canvas 2D, so they work even with hardware acceleration turned off, and they pause while off screen

## Tech stack

| Area      | Tools                      |
| --------- | -------------------------- |
| Framework | React 19, TypeScript, Vite |
| Styling   | Tailwind CSS v4            |
| Animation | Motion, Canvas 2D          |
| Icons     | Simple Icons, Lucide       |

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Project structure

```
src/
├── components/
│   ├── layout/   # Navbar, Footer
│   └── ui/       # GlyphField, SolarSystem, GlassChip, SectionTitle
├── sections/     # Hero, About, Skills, Projects, Contact
├── data/         # Content: projects.ts, skills.ts (orbit, color, and logo per skill)
├── hooks/
├── lib/
├── styles/       # globals.css (theme tokens)
└── types/
```

To update content, edit `src/data/projects.ts` and `src/data/skills.ts`.

## Credits

- Brand logos from [Simple Icons](https://simpleicons.org) (CC0). All trademarks belong to their respective owners.
- Generic icons (for skills without an official logo) from [Lucide](https://lucide.dev) (ISC).
