import type { PlanetSurface } from "@/types";

/**
 * Procedural planet surfaces, painted once into an offscreen canvas.
 *
 * Each pattern tiles horizontally with period P, and the canvas holds it twice
 * (width 2P), so the planet can "spin" by sliding a P/2-wide window across it.
 */

export const TEX_P = 128; // horizontal period (one full turn of the planet)
export const TEX_H = 64; // height (pole to pole)

type RGB = [number, number, number];
const hexToRgb = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
const mix = (c: RGB, to: RGB, t: number): RGB => c.map((v, i) => Math.round(v + (to[i] - v) * t)) as RGB;
const css = (c: RGB, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const WHITE: RGB = [255, 255, 255];
const NIGHT: RGB = [10, 8, 24];

/** Small deterministic RNG so every planet looks the same on each visit. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth noise that wraps horizontally (integer frequencies along x). */
function wrapNoise(rand: () => number) {
  const waves = Array.from({ length: 5 }, (_, k) => ({
    fx: 1 + Math.floor(rand() * 3) + k,
    fy: 0.5 + rand() * 2.5,
    px: rand() * Math.PI * 2,
    py: rand() * Math.PI * 2,
    a: 1 / (k + 1),
  }));
  return (x: number, y: number) => {
    let v = 0;
    for (const w of waves) v += w.a * Math.sin((x / TEX_P) * Math.PI * 2 * w.fx + w.px) * Math.cos((y / TEX_H) * Math.PI * w.fy + w.py);
    return v / 1.8;
  };
}

/** Draw a shape at x, x - P and x + P so it wraps seamlessly. */
const wrapped = (x: number, draw: (x: number) => void) => [x - TEX_P, x, x + TEX_P].forEach(draw);

type Painter = (ctx: CanvasRenderingContext2D, base: RGB, rand: () => number) => void;

const PAINTERS: Record<PlanetSurface, Painter> = {
  // gas giant: wavy bands + a storm
  bands(ctx, base, rand) {
    let y = 0;
    let k = 0;
    while (y < TEX_H) {
      const h = 3 + rand() * 9;
      const tone = k++ % 2 ? mix(base, WHITE, 0.25 + rand() * 0.3) : mix(base, NIGHT, 0.1 + rand() * 0.25);
      const amp = 1 + rand() * 2;
      const freq = 1 + Math.floor(rand() * 3);
      ctx.fillStyle = css(tone);
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= TEX_P; x += 4) ctx.lineTo(x, y + Math.sin((x / TEX_P) * Math.PI * 2 * freq) * amp);
      ctx.lineTo(TEX_P, TEX_H);
      ctx.lineTo(0, TEX_H);
      ctx.fill();
      y += h;
    }
    const sx = rand() * TEX_P, sy = TEX_H * (0.55 + rand() * 0.15);
    wrapped(sx, (x) => {
      ctx.fillStyle = css(mix(base, WHITE, 0.55));
      ctx.beginPath();
      ctx.ellipse(x, sy, 9, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = css(mix(base, NIGHT, 0.35));
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
  },

  // UI panels on a layout grid
  grid(ctx, base) {
    ctx.fillStyle = css(mix(base, NIGHT, 0.35));
    ctx.fillRect(0, 0, TEX_P, TEX_H);
    const rand = rng(7);
    for (let i = 0; i < 26; i++) {
      const x = Math.floor(rand() * 16) * 8;
      const y = Math.floor(rand() * 8) * 8;
      const w = 8 * (1 + Math.floor(rand() * 3));
      const h = 8 * (1 + Math.floor(rand() * 2));
      wrapped(x, (xx) => {
        ctx.fillStyle = css(mix(base, WHITE, 0.15 + rand() * 0.35), 0.9);
        ctx.fillRect(xx + 1, y + 1, w - 2, h - 2);
      });
    }
    ctx.strokeStyle = css(mix(base, WHITE, 0.6), 0.35);
    ctx.lineWidth = 0.6;
    for (let x = 0; x <= TEX_P; x += 8) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, TEX_H);
      ctx.stroke();
    }
    for (let y = 0; y <= TEX_H; y += 8) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(TEX_P, y);
      ctx.stroke();
    }
  },

  // low-poly crystal facets
  facets(ctx, base, rand) {
    const s = 16;
    for (let x = 0; x < TEX_P; x += s) {
      for (let y = 0; y < TEX_H; y += s) {
        const tri = (pts: number[]) => {
          ctx.fillStyle = css(mix(base, rand() > 0.5 ? WHITE : NIGHT, rand() * 0.45));
          ctx.beginPath();
          ctx.moveTo(pts[0], pts[1]);
          ctx.lineTo(pts[2], pts[3]);
          ctx.lineTo(pts[4], pts[5]);
          ctx.fill();
          ctx.strokeStyle = css(mix(base, WHITE, 0.5), 0.3);
          ctx.lineWidth = 0.6;
          ctx.stroke();
        };
        tri([x, y, x + s, y, x, y + s]);
        tri([x + s, y, x + s, y + s, x, y + s]);
      }
    }
  },

  // neural network: nodes and synapses
  neural(ctx, base, rand) {
    ctx.fillStyle = css(mix(base, NIGHT, 0.6));
    ctx.fillRect(0, 0, TEX_P, TEX_H);
    const nodes = Array.from({ length: 18 }, () => ({ x: rand() * TEX_P, y: 6 + rand() * (TEX_H - 12) }));
    ctx.strokeStyle = css(mix(base, WHITE, 0.4), 0.55);
    ctx.lineWidth = 0.8;
    for (const a of nodes) {
      for (const b of nodes) {
        const dx = Math.abs(a.x - b.x), d = Math.hypot(Math.min(dx, TEX_P - dx), a.y - b.y);
        if (a !== b && d < 30) {
          const bx = dx > TEX_P / 2 ? b.x + (b.x < a.x ? TEX_P : -TEX_P) : b.x;
          wrapped(a.x, (x) => {
            ctx.beginPath();
            ctx.moveTo(x, a.y);
            ctx.lineTo(x + (bx - a.x), b.y);
            ctx.stroke();
          });
        }
      }
    }
    for (const n of nodes) {
      wrapped(n.x, (x) => {
        ctx.fillStyle = css(mix(base, WHITE, 0.75));
        ctx.beginPath();
        ctx.arc(x, n.y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  },

  // land and ocean
  continents(ctx, base, rand) {
    paintLand(ctx, base, rand, [40, 90, 160], false);
  },

  // Earth-like globe with meridians, like a web icon
  globe(ctx, base, rand) {
    paintLand(ctx, [70, 170, 110], rand, base, true);
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.lineWidth = 0.7;
    for (let x = 0; x < TEX_P; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, TEX_H);
      ctx.stroke();
    }
    for (const y of [TEX_H * 0.25, TEX_H * 0.5, TEX_H * 0.75]) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(TEX_P, y);
      ctx.stroke();
    }
  },

  // 8-bit terrain
  pixel(ctx, base, rand) {
    const n = wrapNoise(rand);
    const s = 8;
    for (let x = 0; x < TEX_P; x += s) {
      for (let y = 0; y < TEX_H; y += s) {
        const v = n(x, y);
        const c: RGB = v > 0.35 ? [90, 200, 110] : v > 0.1 ? base : v > -0.2 ? mix(base, NIGHT, 0.25) : [60, 120, 230];
        ctx.fillStyle = css(c);
        ctx.fillRect(x, y, s, s);
        ctx.fillStyle = "rgba(255,255,255,0.12)";
        ctx.fillRect(x, y, s, 1);
      }
    }
  },

  // dark crust with glowing cracks
  lava(ctx, base, rand) {
    ctx.fillStyle = css(mix(base, NIGHT, 0.78));
    ctx.fillRect(0, 0, TEX_P, TEX_H);
    for (let i = 0; i < 9; i++) {
      let x = rand() * TEX_P, y = rand() * TEX_H;
      const pts: [number, number][] = [[x, y]];
      for (let k = 0; k < 6; k++) {
        x += (rand() - 0.3) * 14;
        y += (rand() - 0.5) * 10;
        pts.push([x, y]);
      }
      wrapped(0, (off) => {
        ctx.strokeStyle = css(mix(base, [255, 170, 60], 0.45));
        ctx.lineWidth = 1.4;
        ctx.shadowColor = css(mix(base, [255, 150, 40], 0.5));
        ctx.shadowBlur = 4;
        ctx.beginPath();
        pts.forEach(([px, py], j) => (j ? ctx.lineTo(px + off, py) : ctx.moveTo(px + off, py)));
        ctx.stroke();
        ctx.shadowBlur = 0;
      });
    }
  },

  // moon-like craters
  craters(ctx, base, rand) {
    ctx.fillStyle = css(mix(base, NIGHT, 0.15));
    ctx.fillRect(0, 0, TEX_P, TEX_H);
    for (let i = 0; i < 22; i++) {
      const x = rand() * TEX_P, y = rand() * TEX_H, r = 1.5 + rand() * 5;
      wrapped(x, (xx) => {
        ctx.fillStyle = css(mix(base, NIGHT, 0.4));
        ctx.beginPath();
        ctx.arc(xx, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = css(mix(base, WHITE, 0.45), 0.7);
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.arc(xx, y, r, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      });
    }
  },

  // branch lanes, merges, and commit dots
  circuit(ctx, base, rand) {
    ctx.fillStyle = css(mix(base, NIGHT, 0.7));
    ctx.fillRect(0, 0, TEX_P, TEX_H);
    const lanes = [TEX_H * 0.25, TEX_H * 0.5, TEX_H * 0.75];
    const lane = css(mix(base, WHITE, 0.3));
    ctx.strokeStyle = lane;
    ctx.lineWidth = 1.4;
    lanes.forEach((y) => {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(TEX_P, y);
      ctx.stroke();
    });
    for (let i = 0; i < 7; i++) {
      const x = rand() * TEX_P;
      const a = Math.floor(rand() * 2);
      wrapped(x, (xx) => {
        ctx.beginPath();
        ctx.moveTo(xx, lanes[a]);
        ctx.lineTo(xx + 10, lanes[a + 1]);
        ctx.stroke();
      });
    }
    for (let i = 0; i < 16; i++) {
      const x = rand() * TEX_P, y = lanes[Math.floor(rand() * 3)];
      wrapped(x, (xx) => {
        ctx.fillStyle = css(mix(base, WHITE, 0.7));
        ctx.beginPath();
        ctx.arc(xx, y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  },
};

function paintLand(ctx: CanvasRenderingContext2D, land: RGB, rand: () => number, ocean: RGB, ice: boolean) {
  const n = wrapNoise(rand);
  const img = ctx.createImageData(TEX_P, TEX_H);
  for (let y = 0; y < TEX_H; y++) {
    for (let x = 0; x < TEX_P; x++) {
      const v = n(x, y);
      let c: RGB = v > 0.18 ? mix(land, WHITE, Math.min(0.35, (v - 0.18) * 0.8)) : mix(ocean, NIGHT, Math.min(0.4, -v * 0.5));
      if (ice && (y < 5 || y > TEX_H - 6)) c = [235, 240, 250];
      const i = (y * TEX_P + x) * 4;
      img.data[i] = c[0];
      img.data[i + 1] = c[1];
      img.data[i + 2] = c[2];
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

/** Returns a 2P × H canvas holding the seamless surface twice. */
export function createPlanetTexture(surface: PlanetSurface, color: string, seed: number) {
  const tile = document.createElement("canvas");
  tile.width = TEX_P;
  tile.height = TEX_H;
  const tctx = tile.getContext("2d")!;
  const base = hexToRgb(color);
  tctx.fillStyle = css(base);
  tctx.fillRect(0, 0, TEX_P, TEX_H);
  PAINTERS[surface](tctx, base, rng(seed));

  const out = document.createElement("canvas");
  out.width = TEX_P * 2;
  out.height = TEX_H;
  const octx = out.getContext("2d")!;
  octx.drawImage(tile, 0, 0);
  octx.drawImage(tile, TEX_P, 0);
  return out;
}
