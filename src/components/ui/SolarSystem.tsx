import { useEffect, useRef } from "react";
import type { Skill } from "@/types";

/**
 * Skills as a solar system (Canvas 2D, no WebGL needed).
 *
 * - a glowing "iOS" sun with tilted orbits for a 3D feel
 * - planets are shaded spheres lit from the sun; planets in front are larger,
 *   planets behind are dimmer and pass behind the sun
 * - light trails, a ringed planet (SwiftUI), a moon (Swift), twinkling stars, comets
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
const PLANET_RADIUS = [13, 12, 11];
const RINGED = "SwiftUI";
const MOONED = "Swift";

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

    // per-skill colors, precomputed
    let colors: { base: RGB; light: string; mid: string; dark: string }[] = [];
    const prepareColors = () => {
      colors = props.current.skills.map((s) => {
        const base = hexToRgb(s.color);
        return { base, light: mix(base, [255, 255, 255], 0.6), mid: rgba(base, 1), dark: mix(base, [8, 6, 20], 0.7) };
      });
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
    const drawPlanet = (p: Placed, cx: number, cy: number, isActive: boolean, t: number) => {
      const skill = props.current.skills[p.i];
      const c = colors[p.i];
      // light comes from the sun
      const lx = cx - p.x, ly = cy - p.y;
      const ll = Math.hypot(lx, ly) || 1;
      const hx = p.x + (lx / ll) * p.r * 0.45;
      const hy = p.y + (ly / ll) * p.r * 0.45;
      const depthAlpha = 0.55 + 0.45 * ((p.z + 1) / 2);

      // ring (back half)
      const ringed = skill.name === RINGED;
      if (ringed) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(-0.35);
        ctx.strokeStyle = rgba(c.base, 0.55 * depthAlpha);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r * 2, p.r * 0.55, 0, Math.PI, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // glow for the active planet
      if (isActive) {
        ctx.shadowColor = rgba(c.base, 0.9);
        ctx.shadowBlur = 24 * dpr;
      }
      const g = ctx.createRadialGradient(hx, hy, p.r * 0.1, p.x, p.y, p.r);
      g.addColorStop(0, c.light);
      g.addColorStop(0.5, c.mid);
      g.addColorStop(1, c.dark);
      ctx.globalAlpha = depthAlpha;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // ring (front half)
      if (ringed) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(-0.35);
        ctx.strokeStyle = rgba(c.base, 0.8 * depthAlpha);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r * 2, p.r * 0.55, 0, 0, Math.PI);
        ctx.stroke();
        ctx.restore();
      }

      // moon
      if (skill.name === MOONED) {
        const ma = t * 1.8;
        const mx = p.x + Math.cos(ma) * p.r * 2.1;
        const my = p.y + Math.sin(ma) * p.r * 0.8;
        ctx.fillStyle = "rgba(230,226,255,0.9)";
        ctx.beginPath();
        ctx.arc(mx, my, Math.max(2, p.r * 0.22), 0, Math.PI * 2);
        ctx.fill();
      }

      // selection marker: rotating dashed ring
      if (isActive) {
        ctx.globalAlpha = 1;
        ctx.strokeStyle = rgba(c.base, 0.9);
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 5]);
        ctx.lineDashOffset = -t * 14;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r + 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // label
      ctx.globalAlpha = isActive ? 1 : 0.35 + 0.5 * ((p.z + 1) / 2);
      ctx.fillStyle = isActive ? "#ffffff" : "#d9d6e8";
      ctx.font = `${isActive ? 600 : 500} ${W < 520 ? 11 : 12}px Inter, ui-sans-serif, system-ui, sans-serif`;
      ctx.textBaseline = "middle";
      // flip the label to the left side if it would run past the edge
      const gap = p.r + (isActive ? 14 : 8);
      const textW = ctx.measureText(skill.label).width;
      const lx2 = p.x + gap + textW > W - 4 ? p.x - gap - textW : p.x + gap;
      ctx.fillText(skill.label, lx2, p.y);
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
        const size = PLANET_RADIUS[s.orbit] * (0.78 + 0.32 * ((z + 1) / 2)) * (i === activeIdx ? 1.25 : 1);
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
