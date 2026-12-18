import { useEffect, useRef } from "react";
import type { Skill } from "@/types";
import { createPlanetTexture, TEX_H, TEX_P } from "./planetTextures";

/**
 * Skills as a solar system (Canvas 2D, no WebGL needed).
 *
 * - a glowing "iOS" sun with tilted orbits for a 3D feel
 * - every planet has its own spinning surface (gas bands, UI grid, neural net,
 *   pixel terrain, lava, craters, ...) lit from the sun with a day/night side
 * - extras per planet: striped rings, a moon, atom orbits, satellites with
 *   signal pulses, a synapse aura
 * - planets in front are larger; planets behind are dimmer and pass behind the sun
 * - light trails, twinkling stars, comets
 * - hovering a planet slows the system down and highlights it; the mouse also tilts the orbits
 */

interface Props {
  skills: Skill[];
  /** index of the highlighted skill (hovered or selected) */
  active: number;
  onHover: (index: number | null) => void;
  onSelect: (index: number) => void;
}

const ORBIT_RADIUS = [0.2, 0.32, 0.45]; // fraction of the canvas width
const ORBIT_SPEED = [0.32, 0.2, 0.13]; // radians per second
const PLANET_RADIUS = [16, 15, 14];

type RGB = [number, number, number];
const hexToRgb = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
const mix = (c: RGB, to: RGB, t: number) => `rgb(${c.map((v, i) => Math.round(v + (to[i] - v) * t)).join(",")})`;
const rgba = (c: RGB, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

type Star = { x: number; y: number; r: number; phase: number; speed: number };
type Comet = { x: number; y: number; vx: number; vy: number; life: number };
type Placed = { i: number; x: number; y: number; r: number; z: number; angle: number };

export default function SolarSystem({ skills, active, onHover, onSelect }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // keep the latest props readable from the animation loop
  const props = useRef({ skills, active, onHover, onSelect });
  props.current = { skills, active, onHover, onSelect };

  useEffect(() => {
    const wrap = wrapRef.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = 0, H = 0, dpr = 1;
    let stars: Star[] = [];
    let comet: Comet | null = null;
    let nextCometAt = 3;
    let placed: Placed[] = [];
    let hovered: number | null = null;

    const pointer = { x: 0, y: 0, inside: false };
    let tilt = 0.42;
    let timeScale = 1;
    let clock = 0; // orbital time (slows down on hover)

    // per-skill colors and surface textures, precomputed
    let colors: { base: RGB; light: string }[] = [];
    let textures: HTMLCanvasElement[] = [];
    const prepareColors = () => {
      const list = props.current.skills;
      colors = list.map((s) => ({ base: hexToRgb(s.color), light: mix(hexToRgb(s.color), [255, 255, 255], 0.6) }));
      textures = list.map((s, i) => createPlanetTexture(s.planet.surface, s.color, i * 97 + 13));
    };

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      W = r.width;
      H = r.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      const count = Math.round((W * H) / 4500);
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        r: Math.random() * 1.1 + 0.3,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 1.6,
      }));
    };

    // ---------- input ----------
    const hitTest = (x: number, y: number) => {
      let best: number | null = null;
      let bestD = Infinity;
      for (const p of placed) {
        const d = Math.hypot(x - p.x, y - p.y);
        if (d < p.r + 12 && d < bestD) {
          best = p.i;
          bestD = d;
        }
      }
      return best;
    };
    const local = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onMove = (e: PointerEvent) => {
      const p = local(e);
      pointer.x = p.x;
      pointer.y = p.y;
      pointer.inside = true;
      const hit = hitTest(p.x, p.y);
      if (hit !== hovered) {
        hovered = hit;
        props.current.onHover(hit);
        wrap.style.cursor = hit === null ? "default" : "pointer";
      }
    };
    const onLeave = () => {
      pointer.inside = false;
      if (hovered !== null) {
        hovered = null;
        props.current.onHover(null);
      }
      wrap.style.cursor = "default";
    };
    const onDown = (e: PointerEvent) => {
      const p = local(e);
      const hit = hitTest(p.x, p.y);
      if (hit !== null) props.current.onSelect(hit);
    };
    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerleave", onLeave);
    wrap.addEventListener("pointerdown", onDown);

    // ---------- drawing helpers ----------
    /** Circle outline, or a stepped "pixel" circle for the 8-bit planet. */
    const planetPath = (x: number, y: number, r: number, pixel: boolean) => {
      ctx.beginPath();
      if (!pixel) {
        ctx.arc(x, y, r, 0, Math.PI * 2);
        return;
      }
      const step = Math.max(2, r / 4.5);
      for (let gy = -r; gy < r; gy += step) {
        for (let gx = -r; gx < r; gx += step) {
          const cx2 = gx + step / 2, cy2 = gy + step / 2;
          if (cx2 * cx2 + cy2 * cy2 <= r * r) ctx.rect(x + gx, y + gy, step + 0.5, step + 0.5);
        }
      }
    };

    /** Striped ring, drawn as its back half or front half. */
    const drawRing = (p: Placed, c: RGB, front: boolean, alpha: number) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(-0.38);
      for (let k = 0; k < 4; k++) {
        const rx = p.r * (1.5 + k * 0.17);
        ctx.strokeStyle = rgba(k % 2 ? c : ([235, 240, 255] as RGB), (0.35 + 0.15 * k) * alpha * (front ? 1 : 0.6));
        ctx.lineWidth = k === 1 ? 2.4 : 1.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, rx * 0.3, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    };

    /** Atom orbits with electrons (React). */
    const drawAtom = (p: Placed, c: RGB, t: number, front: boolean, alpha: number) => {
      for (let k = 0; k < 3; k++) {
        const rot = (k * Math.PI) / 3 + t * 0.25;
        const rx = p.r * 1.95, ry = p.r * 0.55;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(rot);
        ctx.strokeStyle = rgba(c, 0.55 * alpha);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2);
        ctx.stroke();
        const th = t * 2.6 + k * 2.1;
        const inFront = Math.sin(th) > 0;
        if (inFront === front) {
          ctx.fillStyle = "#ffffff";
          ctx.shadowColor = rgba(c, 1);
          ctx.shadowBlur = 8 * dpr;
          ctx.beginPath();
          ctx.arc(Math.cos(th) * rx, Math.sin(th) * ry, 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }
        ctx.restore();
      }
    };

    /** Two satellites with solar panels (IoT). */
    const drawSatellites = (p: Placed, t: number, front: boolean, alpha: number) => {
      for (let k = 0; k < 2; k++) {
        const th = t * 1.1 + k * Math.PI;
        if (Math.sin(th) > 0 !== front) continue;
        const sx = p.x + Math.cos(th) * p.r * 2.1;
        const sy = p.y + Math.sin(th) * p.r * 0.75;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(th + Math.PI / 2);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = "#e7e9f0";
        ctx.fillRect(-1.5, -1.5, 3, 3);
        ctx.fillStyle = "#6aa7ff";
        ctx.fillRect(-7, -1, 5, 2);
        ctx.fillRect(2, -1, 5, 2);
        ctx.restore();
      }
    };

    const drawPlanet = (p: Placed, cx: number, cy: number, isActive: boolean, t: number) => {
      const skill = props.current.skills[p.i];
      const { surface, extra } = skill.planet;
      const c = colors[p.i].base;
      const r = p.r;
      const pixel = surface === "pixel";
      const depthAlpha = 0.6 + 0.4 * ((p.z + 1) / 2);
      // direction toward the sun (light source)
      const ll = Math.hypot(cx - p.x, cy - p.y) || 1;
      const lx = (cx - p.x) / ll, ly = (cy - p.y) / ll;

      // --- behind the planet ---
      if (extra === "pulse") {
        const k = 0.5 + 0.5 * Math.sin(t * 3);
        const aura = ctx.createRadialGradient(p.x, p.y, r * 0.8, p.x, p.y, r * (2 + k * 0.4));
        aura.addColorStop(0, rgba(c, 0.45 * depthAlpha));
        aura.addColorStop(1, rgba(c, 0));
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      if (extra === "ring") drawRing(p, c, false, depthAlpha);
      if (extra === "atom") drawAtom(p, c, t, false, depthAlpha);
      if (extra === "satellites") drawSatellites(p, t, false, depthAlpha);

      // glow for the active planet
      if (isActive) {
        ctx.save();
        ctx.shadowColor = rgba(c, 0.95);
        ctx.shadowBlur = 26 * dpr;
        ctx.fillStyle = rgba(c, 1);
        planetPath(p.x, p.y, r, pixel);
        ctx.fill();
        ctx.restore();
      }

      // --- spinning surface, clipped to the planet ---
      ctx.save();
      ctx.globalAlpha = depthAlpha;
      planetPath(p.x, p.y, r, pixel);
      ctx.clip();
      const spin = 7 + ((p.i * 5) % 9); // texture pixels per second
      const u = (((reduce ? 0 : t) * spin) % TEX_P + TEX_P) % TEX_P;
      ctx.imageSmoothingEnabled = !pixel;
      ctx.drawImage(textures[p.i], u, 0, TEX_P / 2, TEX_H, p.x - r, p.y - r, r * 2, r * 2);
      ctx.imageSmoothingEnabled = true;

      // AI: synapses flashing across the surface
      if (extra === "pulse" && !reduce) {
        const tick = Math.floor(t * 5);
        for (let k = 0; k < 4; k++) {
          const h = Math.sin(tick * 12.9898 + k * 78.233) * 43758.5453;
          const a = (h - Math.floor(h)) * Math.PI * 2;
          const d = (Math.abs(Math.sin(h)) * 0.8) * r;
          ctx.fillStyle = "rgba(255,255,255,0.95)";
          ctx.shadowColor = "rgba(255,255,255,1)";
          ctx.shadowBlur = 6 * dpr;
          ctx.beginPath();
          ctx.arc(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, 1.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }

      // sphere shading: day/night terminator, limb darkening, specular highlight
      const term = ctx.createRadialGradient(p.x + lx * r * 0.7, p.y + ly * r * 0.7, r * 0.2, p.x + lx * r * 0.4, p.y + ly * r * 0.4, r * 1.75);
      term.addColorStop(0, "rgba(5,3,15,0)");
      term.addColorStop(0.55, "rgba(5,3,15,0.1)");
      term.addColorStop(1, "rgba(5,3,15,0.88)");
      ctx.fillStyle = term;
      ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2);
      const limb = ctx.createRadialGradient(p.x, p.y, r * 0.6, p.x, p.y, r);
      limb.addColorStop(0, "rgba(0,0,0,0)");
      limb.addColorStop(1, "rgba(0,0,0,0.35)");
      ctx.fillStyle = limb;
      ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2);
      const spec = ctx.createRadialGradient(p.x + lx * r * 0.45, p.y + ly * r * 0.45, 0, p.x + lx * r * 0.45, p.y + ly * r * 0.45, r * 0.75);
      spec.addColorStop(0, "rgba(255,255,255,0.32)");
      spec.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = spec;
      ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2);
      ctx.restore();

      // atmosphere rim (lit side brighter)
      if (!pixel) {
        const rim = ctx.createLinearGradient(p.x + lx * r, p.y + ly * r, p.x - lx * r, p.y - ly * r);
        rim.addColorStop(0, rgba(c, 0.9 * depthAlpha));
        rim.addColorStop(1, rgba(c, 0.1 * depthAlpha));
        ctx.strokeStyle = rim;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r + 0.8, 0, Math.PI * 2);
        ctx.stroke();
      }

      // --- in front of the planet ---
      if (extra === "ring") drawRing(p, c, true, depthAlpha);
      if (extra === "atom") drawAtom(p, c, t, true, depthAlpha);
      if (extra === "satellites") {
        drawSatellites(p, t, true, depthAlpha);
        // signal pulses
        if (!reduce) {
          for (let k = 0; k < 2; k++) {
            const ph = ((t * 0.7 + k * 0.5) % 1);
            ctx.strokeStyle = rgba(c, (1 - ph) * 0.5 * depthAlpha);
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(p.x, p.y, r * (1.2 + ph * 1.8), -Math.PI * 0.85, -Math.PI * 0.15);
            ctx.stroke();
          }
        }
      }
      if (extra === "moon") {
        const ma = t * 1.6;
        const mz = Math.sin(ma);
        const mx = p.x + Math.cos(ma) * r * 2;
        const my = p.y + mz * r * 0.7;
        const mr = Math.max(2.5, r * 0.24);
        const mg = ctx.createRadialGradient(mx + lx * mr * 0.5, my + ly * mr * 0.5, 0, mx, my, mr);
        mg.addColorStop(0, "#f4f2ff");
        mg.addColorStop(1, "#6b6688");
        ctx.globalAlpha = mz < 0 ? 0.55 : 1; // dimmer while passing behind
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(mx, my, mr, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // selection marker: rotating dashed ring
      if (isActive) {
        const markR = r * (extra === "ring" || extra === "atom" || extra === "satellites" ? 2.25 : 1) + 8;
        ctx.strokeStyle = rgba(c, 0.9);
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 5]);
        ctx.lineDashOffset = -t * 14;
        ctx.beginPath();
        ctx.arc(p.x, p.y, markR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // label (flips to the left near the right edge)
      ctx.globalAlpha = isActive ? 1 : 0.35 + 0.5 * ((p.z + 1) / 2);
      ctx.fillStyle = isActive ? "#ffffff" : "#d9d6e8";
      ctx.font = `${isActive ? 600 : 500} ${W < 520 ? 11 : 12}px Inter, ui-sans-serif, system-ui, sans-serif`;
      ctx.textBaseline = "middle";
      const wide = extra === "ring" || extra === "atom" || extra === "satellites" || extra === "moon";
      const gap = r * (wide ? 2.2 : 1) + (isActive ? 12 : 8);
      const textW = ctx.measureText(skill.label).width;
      const tx = p.x + gap + textW > W - 4 ? p.x - gap - textW : p.x + gap;
      ctx.fillText(skill.label, tx, p.y);
      ctx.globalAlpha = 1;
    };

    const drawSun = (cx: number, cy: number, R: number, t: number) => {
      const pulse = 1 + Math.sin(t * 1.6) * 0.04;
      // corona
      const corona = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 3.4 * pulse);
      corona.addColorStop(0, "rgba(157,135,255,0.45)");
      corona.addColorStop(0.4, "rgba(124,92,255,0.15)");
      corona.addColorStop(1, "rgba(124,92,255,0)");
      ctx.fillStyle = corona;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 3.4 * pulse, 0, Math.PI * 2);
      ctx.fill();
      // core
      const core = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R);
      core.addColorStop(0, "#ffffff");
      core.addColorStop(0.45, "#ddd3ff");
      core.addColorStop(1, "#7c5cff");
      ctx.shadowColor = "rgba(157,135,255,0.9)";
      ctx.shadowBlur = 30 * dpr;
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#1d1640";
      ctx.font = `700 ${Math.round(R * 0.42)}px Inter, ui-sans-serif, system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("iOS", cx, cy + 1);
      ctx.textAlign = "start";
    };

    // ---------- loop ----------
    let raf = 0;
    let visible = true;
    let last = performance.now() / 1000;

    const frame = () => {
      raf = requestAnimationFrame(frame);
      const t = performance.now() / 1000;
      const dt = Math.min(0.05, t - last);
      last = t;
      if (!W) return;
      const { skills: list, active: activeIdx } = props.current;
      if (colors.length !== list.length) prepareColors();

      // slow down on hover, tilt with the mouse
      timeScale += ((hovered !== null ? 0.12 : 1) - timeScale) * Math.min(1, dt * 4);
      if (!reduce) clock += dt * timeScale;
      const tiltTarget = pointer.inside && !reduce ? 0.32 + (pointer.y / H) * 0.22 : 0.42;
      tilt += (tiltTarget - tilt) * Math.min(1, dt * 3);

      const cx = W / 2;
      const cy = H / 2;
      const maxRx = Math.min(W * 0.46, (H * 0.44) / tilt);
      const scale = maxRx / ORBIT_RADIUS[2];
      const radii = ORBIT_RADIUS.map((r) => r * scale);
      const sunR = Math.max(20, Math.min(38, radii[0] * 0.32));

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // stars
      for (const s of stars) {
        const a = reduce ? 0.5 : 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
        ctx.fillStyle = `rgba(220,214,255,${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // comet
      if (!reduce && !comet && t > nextCometAt) {
        comet = { x: Math.random() * W * 0.4, y: -20, vx: 260 + Math.random() * 120, vy: 120 + Math.random() * 80, life: 0 };
        nextCometAt = t + 7 + Math.random() * 6;
      }
      if (comet) {
        comet.life += dt;
        comet.x += comet.vx * dt;
        comet.y += comet.vy * dt;
        const len = 0.35;
        const tx = comet.x - comet.vx * len, ty = comet.y - comet.vy * len;
        const g = ctx.createLinearGradient(comet.x, comet.y, tx, ty);
        g.addColorStop(0, "rgba(240,236,255,0.9)");
        g.addColorStop(1, "rgba(157,135,255,0)");
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(comet.x, comet.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        if (comet.x > W + 60 || comet.y > H + 60) comet = null;
      }

      // planet positions
      const perOrbit = [0, 0, 0];
      const counts = [0, 0, 0];
      list.forEach((s) => counts[s.orbit]++);
      placed = list.map((s, i) => {
        const k = perOrbit[s.orbit]++;
        const angle = (k / counts[s.orbit]) * Math.PI * 2 + s.orbit * 0.9 + clock * ORBIT_SPEED[s.orbit];
        const z = Math.sin(angle);
        const rx = radii[s.orbit];
        const size = PLANET_RADIUS[s.orbit] * (0.78 + 0.32 * ((z + 1) / 2)) * (i === activeIdx ? 1.3 : 1);
        return { i, x: cx + Math.cos(angle) * rx, y: cy + Math.sin(angle) * rx * tilt, r: size, z, angle };
      });
      const activeOrbit = list[activeIdx]?.orbit;

      // orbits: back halves first (behind the sun)
      const drawOrbits = (start: number, end: number) => {
        radii.forEach((rx, o) => {
          ctx.strokeStyle = o === activeOrbit ? "rgba(157,135,255,0.38)" : "rgba(157,135,255,0.16)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx, rx * tilt, 0, start, end);
          ctx.stroke();
        });
      };
      drawOrbits(Math.PI, Math.PI * 2);

      // light trails behind each planet
      for (const p of placed) {
        const o = list[p.i].orbit;
        const rx = radii[o];
        const c = colors[p.i].base;
        for (let seg = 0; seg < 4; seg++) {
          const a0 = p.angle - 0.6 + seg * 0.15;
          ctx.strokeStyle = rgba(c, 0.06 + seg * 0.08);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx, rx * tilt, 0, a0, a0 + 0.15);
          ctx.stroke();
        }
      }

      const behind = placed.filter((p) => p.z < 0).sort((a, b) => a.z - b.z);
      const front = placed.filter((p) => p.z >= 0).sort((a, b) => a.z - b.z);
      for (const p of behind) drawPlanet(p, cx, cy, p.i === activeIdx, t);
      drawSun(cx, cy, sunR, t);
      drawOrbits(0, Math.PI);
      for (const p of front) drawPlanet(p, cx, cy, p.i === activeIdx, t);
    };

    const start = () => {
      if (!raf && visible && !document.hidden) {
        last = performance.now() / 1000;
        raf = requestAnimationFrame(frame);
      }
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    prepareColors();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    resize();
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(wrap);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVis);
    start();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerleave", onLeave);
      wrap.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return (
    <div ref={wrapRef} className="relative h-full w-full select-none" aria-hidden>
      <canvas ref={canvasRef} className="absolute inset-0" />
    </div>
  );
}
