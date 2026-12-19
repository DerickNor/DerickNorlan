import { useEffect, useRef } from "react";

/**
 * Interactive glyph field (Canvas 2D, no WebGL needed).
 *
 * - glyphs scramble and pulse, with faded edges (vignette)
 * - light trails fall down random columns
 * - mouse lens: glyphs near the cursor grow, brighten, and push outward
 * - now and then a glyph flies out of the screen toward the viewer
 * - several words decode at once in different spots (SWIFTUI, UIKIT, ...)
 */

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*+=-_<>[]{}()!?:;/|~".split("");
const WORDS = ["SWIFTUI", "UIKIT", "SWIFT", "XCODE", "AI × IoT", "iOS", "CORE ML", "BUILD"];

const FONT_SIZE = 20;
const CELL_W = 15;
const CELL_H = 30;
const FAMILY = 'ui-monospace, "SF Mono", Menlo, Monaco, Consolas, monospace';

const LENS_R = 95; // mouse lens radius (px)
const LENS_SCALE = 0.55; // max scale at the lens center
const LENS_PUSH = 9; // outward push (px)

const MAX_WORDS = 3; // words shown at the same time
const LETTER_STAGGER = 0.045; // delay between letters while decoding (s)
const DECODE_DELAY = 0.25; // scramble phase before the first letter resolves
const WORD_HOLD = 1.7; // how long a word stays readable

// Palette: dark purple → bright purple → near white (highlights)
const MAX_B = 1.75;
const STOPS: [number, [number, number, number]][] = [
  [0, [38, 31, 72]],
  [0.5, [88, 72, 170]],
  [1, [157, 135, 255]],
  [MAX_B, [246, 243, 255]],
];
const PALETTE_SIZE = 48;
const PALETTE = Array.from({ length: PALETTE_SIZE }, (_, i) => {
  const b = (i / (PALETTE_SIZE - 1)) * MAX_B;
  let k = 0;
  while (k < STOPS.length - 2 && b > STOPS[k + 1][0]) k++;
  const [b0, c0] = STOPS[k];
  const [b1, c1] = STOPS[k + 1];
  const t = Math.min(1, Math.max(0, (b - b0) / (b1 - b0)));
  const c = c0.map((v, j) => Math.round(v + (c1[j] - v) * t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
});
const colorFor = (b: number) => PALETTE[Math.max(0, Math.min(PALETTE_SIZE - 1, Math.round((b / MAX_B) * (PALETTE_SIZE - 1))))];

const randChar = () => (Math.random() * CHARS.length) | 0;
const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

type Particle = { x: number; y: number; vx: number; vy: number; z: number; vz: number; ch: string; life: number; max: number };
type Drop = { col: number; y: number; speed: number; len: number };
type Word = { id: number; cells: number[]; letters: string[]; start: number; row: number; c0: number; c1: number };

export default function GlyphField({ className = "" }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ---------- grid state ----------
    let W = 0, H = 0, dpr = 1, cols = 0, rows = 0, n = 0, ox = 0, oy = 0;
    let chars = new Uint8Array(0);
    let bright = new Float32Array(0);
    let target = new Float32Array(0);
    let flash = new Float32Array(0);
    let dropBoost = new Float32Array(0);
    let vig = new Float32Array(0);
    let lockWord = new Int16Array(0); // id of the word using this cell (-1 = free)
    let lockLetter = new Int16Array(0); // letter index within the word

    const particles: Particle[] = [];
    const drops: Drop[] = [];
    const words = new Map<number, Word>();
    let nextWordId = 0;
    let wordCursor = 0;
    let nextWordAt = 0.4;
    let nextPopAt = 0.8;

    const pointer = { x: 0, y: 0, active: false, inf: 0 };
    const tilt = { x: 0, y: 0 };

    const cellX = (i: number) => ox + (i % cols) * CELL_W;
    const cellY = (i: number) => oy + ((i / cols) | 0) * CELL_H;

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      W = r.width;
      H = r.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      cols = Math.max(1, Math.floor(W / CELL_W));
      rows = Math.max(1, Math.floor(H / CELL_H));
      n = cols * rows;
      ox = (W - (cols - 1) * CELL_W) / 2;
      oy = (H - (rows - 1) * CELL_H) / 2;
      chars = new Uint8Array(n);
      bright = new Float32Array(n);
      target = new Float32Array(n);
      flash = new Float32Array(n);
      dropBoost = new Float32Array(n);
      vig = new Float32Array(n);
      lockWord = new Int16Array(n).fill(-1);
      lockLetter = new Int16Array(n);
      for (let i = 0; i < n; i++) {
        chars[i] = randChar();
        target[i] = bright[i] = Math.pow(Math.random(), 1.6);
        const ex = (cellX(i) - W / 2) / (W / 2);
        const ey = (cellY(i) - H / 2) / (H / 2);
        vig[i] = 1 - smoothstep(0.45, 1.0, Math.sqrt(ex * ex + ey * ey * 0.8));
      }
      words.clear();
    };

    // ---------- words ----------
    /** Find a visible spot (away from the faded edges) that does not crowd another word. */
    const placeWord = (len: number) => {
      const marginC = Math.max(2, Math.floor(cols * 0.16));
      const marginR = Math.max(1, Math.floor(rows * 0.18));
      const span = cols - len - marginC * 2;
      if (span < 0) return null;
      for (let tries = 0; tries < 24; tries++) {
        const row = marginR + Math.floor(Math.random() * Math.max(1, rows - marginR * 2));
        const col = marginC + Math.floor(Math.random() * (span + 1));
        let clash = false;
        for (const w of words.values()) {
          if (Math.abs(w.row - row) <= 2 && col <= w.c1 + 3 && col + len - 1 >= w.c0 - 3) {
            clash = true;
            break;
          }
        }
        if (!clash) return { row, col };
      }
      return null;
    };

    const startWord = (t: number) => {
      const text = WORDS[wordCursor++ % WORDS.length];
      const spot = placeWord(text.length);
      if (!spot) return;
      const id = nextWordId++;
      const cells: number[] = [];
      const letters: string[] = [];
      [...text].forEach((ch, j) => {
        if (ch === " ") return;
        const i = spot.row * cols + spot.col + j;
        lockWord[i] = id;
        lockLetter[i] = cells.length;
        cells.push(i);
        letters.push(ch);
      });
      words.set(id, { id, cells, letters, start: t, row: spot.row, c0: spot.col, c1: spot.col + text.length - 1 });
    };

    const releaseWord = (w: Word) => {
      for (const i of w.cells) {
        lockWord[i] = -1;
        flash[i] = 0.9;
      }
      words.delete(w.id);
    };

    // ---------- "out of the screen" particles ----------
    const spawnParticle = (i: number) => {
      const x = cellX(i), y = cellY(i);
      particles.push({
        x, y,
        vx: (x - W / 2) * 0.5 + (Math.random() - 0.5) * 60,
        vy: (y - H / 2) * 0.5 + (Math.random() - 0.5) * 60 - 10,
        z: 0,
        vz: 0.8 + Math.random() * 0.6,
        ch: CHARS[chars[i]],
        life: 0,
        max: 1.1 + Math.random() * 0.6,
      });
      bright[i] = 0;
      chars[i] = randChar();
    };

    // ---------- input (hover only) ----------
    const onMove = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.active = e.pointerType === "mouse";
    };
    const onLeave = () => {
      pointer.active = false;
    };
    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerleave", onLeave);

    // "glyph-burst" event: launch a burst of glyphs and decode words right away
    const onBurst = () => {
      if (reduce || !n) return;
      for (let k = 0; k < 70; k++) {
        const i = (Math.random() * n) | 0;
        if (vig[i] > 0.4 && lockWord[i] < 0) spawnParticle(i);
      }
      nextWordAt = 0;
    };
    window.addEventListener("glyph-burst", onBurst);

    // ---------- loop ----------
    let raf = 0;
    let visible = true;
    let last = performance.now() / 1000;
    let glow = new Int32Array(0);
    let drawB = new Float32Array(0), drawS = new Float32Array(0), drawX = new Float32Array(0), drawY = new Float32Array(0);
    const drawCh: string[] = [];

    const frame = () => {
      raf = requestAnimationFrame(frame);
      const t = performance.now() / 1000;
      const dt = Math.min(0.05, t - last);
      last = t;
      if (!n) return;
      if (drawB.length !== n) {
        drawB = new Float32Array(n);
        drawS = new Float32Array(n);
        drawX = new Float32Array(n);
        drawY = new Float32Array(n);
        glow = new Int32Array(n);
      }

      // randomly swap glyphs and brightness targets
      const scramble = n * (reduce ? 0.04 : 0.7) * dt;
      for (let k = 0; k < scramble; k++) {
        const i = (Math.random() * n) | 0;
        if (lockWord[i] < 0) chars[i] = randChar();
      }
      const retarget = n * 0.3 * dt;
      for (let k = 0; k < retarget; k++) target[(Math.random() * n) | 0] = Math.pow(Math.random(), 1.6);
      const ease = Math.min(1, dt * 3);
      const decay = Math.exp(-dt * 2.5);
      for (let i = 0; i < n; i++) {
        bright[i] += (target[i] - bright[i]) * ease;
        flash[i] *= decay;
      }

      // falling light trails
      dropBoost.fill(0);
      if (!reduce) {
        while (drops.length < Math.max(2, Math.round(cols / 12))) {
          drops.push({ col: (Math.random() * cols) | 0, y: -Math.random() * rows, speed: 4 + Math.random() * 6, len: 4 + Math.random() * 6 });
        }
        for (let d = drops.length - 1; d >= 0; d--) {
          const drop = drops[d];
          drop.y += drop.speed * dt;
          const head = Math.floor(drop.y);
          for (let k = 0; k < drop.len; k++) {
            const r = head - k;
            if (r < 0 || r >= rows) continue;
            const i = r * cols + drop.col;
            dropBoost[i] = Math.max(dropBoost[i], (1 - k / drop.len) * 0.9);
            if (k === 0 && lockWord[i] < 0 && Math.random() < 0.5) chars[i] = randChar();
          }
          if (head - drop.len > rows) drops.splice(d, 1);
        }
      }

      // words: several at once, staggered
      for (const w of words.values()) {
        if (t - w.start > DECODE_DELAY + w.letters.length * LETTER_STAGGER + WORD_HOLD) releaseWord(w);
      }
      if (!reduce && words.size < MAX_WORDS && t > nextWordAt) {
        startWord(t);
        nextWordAt = t + 0.45 + Math.random() * 0.5;
      }

      // periodically launch a glyph out of the screen
      if (!reduce && t > nextPopAt) {
        nextPopAt = t + 0.5 + Math.random() * 0.9;
        for (let tries = 0; tries < 20; tries++) {
          const i = (Math.random() * n) | 0;
          if (vig[i] > 0.7 && lockWord[i] < 0 && bright[i] > 0.5) {
            spawnParticle(i);
            break;
          }
        }
      }

      // lens and 3D tilt follow the mouse
      pointer.inf += ((pointer.active ? 1 : 0) - pointer.inf) * Math.min(1, dt * 6);
      if (!reduce) {
        const tx = pointer.active ? (pointer.x / W - 0.5) * 12 : 0;
        const ty = pointer.active ? -(pointer.y / H - 0.5) * 9 : 0;
        tilt.x += (tx - tilt.x) * Math.min(1, dt * 4);
        tilt.y += (ty - tilt.y) * Math.min(1, dt * 4);
        canvas.style.transform = `perspective(900px) rotateX(${tilt.y.toFixed(2)}deg) rotateY(${tilt.x.toFixed(2)}deg)`;
      }

      // ---------- compute each cell ----------
      const lensR2 = LENS_R * LENS_R;
      let glowCount = 0;
      for (let i = 0; i < n; i++) {
        if (vig[i] < 0.02) {
          drawB[i] = -1;
          continue;
        }
        const x = cellX(i), y = cellY(i);
        let b = bright[i] * 0.85 + flash[i] + dropBoost[i];
        let s = 1, dx = 0, dy = 0;
        let ch = CHARS[chars[i]];

        // spotlight: dim the cells around a word so it reads clearly
        if (words.size && lockWord[i] < 0) {
          const r = (i / cols) | 0, c = i % cols;
          for (const w of words.values()) {
            if (Math.abs(r - w.row) <= 1 && c >= w.c0 - 2 && c <= w.c1 + 2) {
              b *= 1 - 0.65 * Math.min(1, (t - w.start) / 0.3);
              break;
            }
          }
        }

        // mouse lens
        if (pointer.inf > 0.01) {
          const ddx = x - pointer.x, ddy = y - pointer.y;
          const d2 = ddx * ddx + ddy * ddy;
          if (d2 < lensR2 * 4) {
            const f = Math.exp(-d2 / lensR2) * pointer.inf;
            b += f;
            if (!reduce) {
              s += f * LENS_SCALE;
              const d = Math.sqrt(d2) || 1;
              dx = (ddx / d) * f * LENS_PUSH;
              dy = (ddy / d) * f * LENS_PUSH;
              if (lockWord[i] < 0 && Math.random() < f * dt * 10) chars[i] = randChar();
            }
          }
        }

        // letters of a word being decoded
        const wid = lockWord[i];
        if (wid >= 0) {
          const w = words.get(wid);
          if (w) {
            const j = lockLetter[i];
            const age = t - w.start;
            const reveal = DECODE_DELAY + j * LETTER_STAGGER;
            if (age < reveal) {
              ch = CHARS[randChar()];
              b = Math.max(b, 0.95);
            } else {
              ch = w.letters[j];
              b = MAX_B;
              s = Math.max(s, 1.12 + Math.max(0, 1 - (age - reveal) / 0.2) * 0.45);
            }
          }
        }

        drawB[i] = b;
        drawS[i] = s;
        drawX[i] = x + dx;
        drawY[i] = y + dy;
        drawCh[i] = ch;
        if (b > 1.15 || wid >= 0) glow[glowCount++] = i;
      }

      // ---------- render ----------
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.font = `500 ${FONT_SIZE}px ${FAMILY}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // pass 1: regular cells
      ctx.shadowBlur = 0;
      for (let i = 0; i < n; i++) {
        const b = drawB[i];
        if (b < 0 || b > 1.15 || lockWord[i] >= 0) continue;
        ctx.globalAlpha = vig[i];
        ctx.fillStyle = colorFor(b);
        ctx.setTransform(dpr * drawS[i], 0, 0, dpr * drawS[i], dpr * drawX[i], dpr * drawY[i]);
        ctx.fillText(drawCh[i], 0, 0);
      }

      // pass 2: brightest cells with glow (shadowBlur is costly, so only a few)
      ctx.shadowColor = "rgba(150,125,255,0.9)";
      for (let g = 0; g < glowCount; g++) {
        const i = glow[g];
        ctx.globalAlpha = Math.min(1, vig[i] + 0.25);
        ctx.shadowBlur = (lockWord[i] >= 0 ? 18 : 10) * dpr;
        ctx.fillStyle = colorFor(drawB[i]);
        ctx.setTransform(dpr * drawS[i], 0, 0, dpr * drawS[i], dpr * drawX[i], dpr * drawY[i]);
        ctx.fillText(drawCh[i], 0, 0);
      }

      // pass 3: particles grow as if approaching the viewer
      ctx.shadowBlur = 14 * dpr;
      for (let p = particles.length - 1; p >= 0; p--) {
        const q = particles[p];
        q.life += dt;
        if (q.life > q.max) {
          particles.splice(p, 1);
          continue;
        }
        q.z += q.vz * dt;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        const k = q.life / q.max;
        const s = 1 + q.z * q.z * 4;
        ctx.globalAlpha = Math.max(0, 1 - k) * Math.min(1, q.life * 8);
        ctx.fillStyle = colorFor(1.2 + (1 - k) * 0.4);
        ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * q.x, dpr * q.y);
        ctx.fillText(q.ch, 0, 0);
      }
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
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
      window.removeEventListener("glyph-burst", onBurst);
    };
  }, []);

  return (
    <div ref={wrapRef} className={`relative h-full w-full select-none ${className}`} aria-hidden>
      <canvas ref={canvasRef} className="absolute inset-0 will-change-transform" />
    </div>
  );
}
