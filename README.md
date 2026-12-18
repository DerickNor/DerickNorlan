# Portfolio

Minimalist personal portfolio with interactive 3D, built for an iOS developer exploring mobile, AI, and IoT.

## Features

- **3D hero**: a procedural clay-style avatar that waves, blinks, and follows the cursor, next to a refractive glass knot
- **3D keyboard skills**: each key is a skill; click one to see its details, or press the space bar to jump to Contact
- **Parallax and motion**: layered glass chips, scroll-reveal animations, and support for `prefers-reduced-motion`
- **Graceful fallback**: if WebGL is unavailable, the site still works and the keyboard switches to a 2D grid
- **Performance**: 3D scenes are lazy-loaded and pause rendering while off screen

## Tech stack

| Area      | Tools                                     |
| --------- | ----------------------------------------- |
| Framework | React 19, TypeScript, Vite                |
| Styling   | Tailwind CSS v4                           |
| 3D        | Three.js, React Three Fiber, Drei         |
| Animation | Motion                                    |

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
│   ├── three/    # 3D scenes: Avatar, HeroScene, Keyboard, Safe3D
│   └── ui/       # Reusable UI: SectionTitle, GlassChip
├── sections/     # Hero, About, Skills, Projects, Contact
├── data/         # Content: projects.ts, skills.ts
├── hooks/        # useInView
├── lib/          # webgl detection
├── styles/       # globals.css (theme tokens)
└── types/
```

To update content, edit `src/data/projects.ts` and `src/data/skills.ts`.
