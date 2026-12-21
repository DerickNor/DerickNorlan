import { useEffect, useLayoutEffect, useRef } from "react";
import type { Skill } from "@/types";

/**
 * Skills as a solar system (Canvas 2D, no WebGL needed).
 *
 * - a glowing "iOS" sun with tilted orbits for a 3D feel
 * - each skill orbits as a glass badge carrying its logo, tinted with its color
 * - badges in front are larger; badges behind are dimmer and pass behind the sun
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
const BADGE_RADIUS = [19, 18, 17];

type RGB = [number, number, number];
const hexToRgb = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
const mixRgb = (c: RGB, to: RGB, t: number): RGB => c.map((v, i) => Math.round(v + (to[i] - v) * t)) as RGB;
const rgba = (c: RGB, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

type Star = { x: number; y: number; r: number; phase: number; speed: number };
type Comet = { x: number; y: number; vx: number; vy: number; life: number };
type Placed = { i: number; x: number; y: number; r: number; z: number; angle: number };

export default function SolarSystem({ skills, active, onHover, onSelect }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // keep the latest props readable from the animation loop
  const props = useRef({ skills, active, onHover, onSelect });
  useLayoutEffect(() => {
    props.current = { skills, active, onHover, onSelect };
  });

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

    // per-skill colors and logo images, precomputed
    let colors: { base: RGB; logo: RGB }[] = [];
    let logos: HTMLImageElement[] = [];
    const prepareColors = () => {
      const list = props.current.skills;
      colors = list.map((s) => {
        const base = hexToRgb(s.color);
        // lift very dark brand colors so the logo stays readable on the dark badge
        const lum = (0.2126 * base[0] + 0.7152 * base[1] + 0.0722 * base[2]) / 255;
        return { base, logo: lum < 0.45 ? mixRgb(base, [255, 255, 255], 0.35) : base };
      });
      logos = list.map((s, i) => {
        const img = new Image();
        const [r, g, b] = colors[i].logo;
        const svg = s.icon.replace(/currentColor/g, `rgb(${r},${g},${b})`);
        img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
        return img;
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
    const drawBadge = (p: Placed, cx: number, cy: number, isActive: boolean, t: number) => {
      const skill = props.current.skills[p.i];
      const c = colors[p.i].base;
      const r = p.r;
      const depth = (p.z + 1) / 2;
      const alpha = 0.55 + 0.45 * depth;
      // light comes from the sun
      const ll = Math.hypot(cx - p.x, cy - p.y) || 1;
      const lx = (cx - p.x) / ll, ly = (cy - p.y) / ll;

      ctx.save();
      ctx.globalAlpha = alpha;

      // soft colored halo
      const halo = ctx.createRadialGradient(p.x, p.y, r * 0.6, p.x, p.y, r * (isActive ? 2.6 : 1.9));
      halo.addColorStop(0, rgba(c, isActive ? 0.45 : 0.22));
      halo.addColorStop(1, rgba(c, 0));
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r * (isActive ? 2.6 : 1.9), 0, Math.PI * 2);
      ctx.fill();

      // glass disc, slightly brighter on the side facing the sun
      const disc = ctx.createRadialGradient(p.x + lx * r * 0.5, p.y + ly * r * 0.5, r * 0.1, p.x, p.y, r);
      disc.addColorStop(0, "rgba(26,38,68,0.95)");
      disc.addColorStop(1, "rgba(9,13,26,0.95)");
      ctx.fillStyle = disc;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
      const tint = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
      tint.addColorStop(0, rgba(c, 0.16));
      tint.addColorStop(1, rgba(c, 0.04));
      ctx.fillStyle = tint;
      ctx.fill();

      // rim: colored, brighter toward the sun
      const rim = ctx.createLinearGradient(p.x + lx * r, p.y + ly * r, p.x - lx * r, p.y - ly * r);
      rim.addColorStop(0, rgba(c, 0.95));
      rim.addColorStop(1, rgba(c, 0.25));
      ctx.strokeStyle = rim;
      ctx.lineWidth = isActive ? 1.8 : 1.3;
      ctx.stroke();

      // glass reflection along the top edge
      ctx.strokeStyle = "rgba(255,255,255,0.28)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r - 2.5, Math.PI * 1.15, Math.PI * 1.75);
      ctx.stroke();

      // logo
      const img = logos[p.i];
      if (img.complete && img.naturalWidth) {
        const size = r * 1.12;
        ctx.drawImage(img, p.x - size / 2, p.y - size / 2, size, size);
      }
      ctx.restore();

      // selection marker: rotating dashed ring
      if (isActive) {
        ctx.strokeStyle = rgba(c, 0.9);
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 5]);
        ctx.lineDashOffset = -t * 14;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r + 7, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // label (flips to the left near the right edge); small canvases only label the active badge
      if (W < 560 && !isActive) return;
      ctx.globalAlpha = isActive ? 1 : 0.35 + 0.5 * depth;
      ctx.fillStyle = isActive ? "#ffffff" : "#d4deec";
      ctx.font = `${isActive ? 600 : 500} ${W < 520 ? 11 : 12}px Inter, ui-sans-serif, system-ui, sans-serif`;
      ctx.textBaseline = "middle";
      const gap = r + (isActive ? 13 : 8);
      const textW = ctx.measureText(skill.label).width;
      const tx = p.x + gap + textW > W - 4 ? p.x - gap - textW : p.x + gap;
      ctx.fillText(skill.label, tx, p.y);
      ctx.globalAlpha = 1;
    };

    const drawSun = (cx: number, cy: number, R: number, t: number) => {
      const pulse = 1 + Math.sin(t * 1.6) * 0.04;
      // corona
      const corona = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 3.4 * pulse);
      corona.addColorStop(0, "rgba(120,176,255,0.45)");
      corona.addColorStop(0.4, "rgba(61,139,255,0.15)");
      corona.addColorStop(1, "rgba(61,139,255,0)");
      ctx.fillStyle = corona;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 3.4 * pulse, 0, Math.PI * 2);
      ctx.fill();
      // core
      const core = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R);
      core.addColorStop(0, "#ffffff");
      core.addColorStop(0.45, "#d6e7ff");
      core.addColorStop(1, "#3d8bff");
      ctx.shadowColor = "rgba(120,176,255,0.9)";
      ctx.shadowBlur = 30 * dpr;
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#0b1d40";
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
      const baseTilt = W < 560 ? 0.55 : 0.42;
      const tiltTarget = pointer.inside && !reduce ? baseTilt - 0.1 + (pointer.y / H) * 0.22 : baseTilt;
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
        ctx.fillStyle = `rgba(214,230,255,${a.toFixed(3)})`;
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
        g.addColorStop(0, "rgba(236,245,255,0.9)");
        g.addColorStop(1, "rgba(120,176,255,0)");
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
        const fit = Math.min(1, Math.max(0.6, W / 640)); // smaller badges on narrow screens
        const size = BADGE_RADIUS[s.orbit] * fit * (0.78 + 0.32 * ((z + 1) / 2)) * (i === activeIdx ? 1.3 : 1);
        return { i, x: cx + Math.cos(angle) * rx, y: cy + Math.sin(angle) * rx * tilt, r: size, z, angle };
      });
      const activeOrbit = list[activeIdx]?.orbit;

      // orbits: back halves first (behind the sun)
      const drawOrbits = (start: number, end: number) => {
        radii.forEach((rx, o) => {
          ctx.strokeStyle = o === activeOrbit ? "rgba(120,176,255,0.38)" : "rgba(120,176,255,0.16)";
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
      for (const p of behind) drawBadge(p, cx, cy, p.i === activeIdx, t);
      drawSun(cx, cy, sunR, t);
      drawOrbits(0, Math.PI);
      for (const p of front) drawBadge(p, cx, cy, p.i === activeIdx, t);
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
