import { useEffect, useRef } from "react";

/**
 * Lapangan karakter interaktif (Canvas 2D — tidak butuh WebGL).
 *
 * - karakter berganti & berdenyut, tepi memudar (vignette)
 * - "hujan" cahaya yang turun per kolom
 * - lensa mouse: karakter di dekat kursor membesar, menyala & terdorong keluar
 * - klik/tap: gelombang kejut + karakter terbang "keluar dari layar"
 * - kata tersembunyi sesekali ter-decode di tengah (SWIFT, AI × IoT, …)
 */

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*+=-_<>[]{}()!?:;/|~".split("");
const WORDS = ["SWIFT", "SWIFTUI", "UIKIT", "AI × IoT", "iOS DEV", "BUILD", "HELLO"];

const FONT_SIZE = 20;
const CELL_W = 15;
const CELL_H = 30;
const FAMILY = 'ui-monospace, "SF Mono", Menlo, Monaco, Consolas, monospace';
const LENS_R = 95; // radius lensa mouse (px)
const LENS_SCALE = 0.55; // pembesaran maksimum di pusat lensa
const LENS_PUSH = 9; // dorongan keluar (px)
const WAVE_SPEED = 520; // px per detik
const WAVE_LIFE = 1.6; // detik

// Palet: ungu gelap → ungu terang → hampir putih (untuk sorotan)
const STOPS: [number, [number, number, number]][] = [
  [0, [38, 31, 72]],
  [0.5, [88, 72, 170]],
  [1, [157, 135, 255]],
  [1.75, [246, 243, 255]],
];
const PALETTE_SIZE = 48;
const PALETTE = Array.from({ length: PALETTE_SIZE }, (_, i) => {
  const b = (i / (PALETTE_SIZE - 1)) * 1.75;
  let k = 0;
  while (k < STOPS.length - 2 && b > STOPS[k + 1][0]) k++;
  const [b0, c0] = STOPS[k];
  const [b1, c1] = STOPS[k + 1];
  const t = Math.min(1, Math.max(0, (b - b0) / (b1 - b0)));
  const c = c0.map((v, j) => Math.round(v + (c1[j] - v) * t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
});
const colorFor = (b: number) => PALETTE[Math.max(0, Math.min(PALETTE_SIZE - 1, Math.round((b / 1.75) * (PALETTE_SIZE - 1))))];

const randChar = () => (Math.random() * CHARS.length) | 0;
const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

type Particle = { x: number; y: number; vx: number; vy: number; z: number; vz: number; ch: string; life: number; max: number };
type Wave = { x: number; y: number; t: number };
type Drop = { col: number; y: number; speed: number; len: number };
type Word = { cells: number[]; letters: string[]; start: number; hold: number; row: number; c0: number; c1: number };

export default function GlyphField({ className = "" }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ---------- state grid ----------
    let W = 0, H = 0, dpr = 1, cols = 0, rows = 0, n = 0, ox = 0, oy = 0;
    let chars = new Uint8Array(0);
    let bright = new Float32Array(0);
    let target = new Float32Array(0);
    let flash = new Float32Array(0);
    let dropBoost = new Float32Array(0);
    let vig = new Float32Array(0);
    let lock = new Int16Array(0); // -1 = bebas, selain itu = index huruf kata
    let glowList = new Int32Array(0);

    const particles: Particle[] = [];
    const waves: Wave[] = [];
    const drops: Drop[] = [];
    let word: Word | null = null;
    let wordIdx = 0;
    let nextWordAt = 1.2;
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
      lock = new Int16Array(n).fill(-1);
      glowList = new Int32Array(n);
      for (let i = 0; i < n; i++) {
        chars[i] = randChar();
        target[i] = bright[i] = Math.pow(Math.random(), 1.6);
        const ex = (cellX(i) - W / 2) / (W / 2);
        const ey = (cellY(i) - H / 2) / (H / 2);
        vig[i] = 1 - smoothstep(0.45, 1.0, Math.sqrt(ex * ex + ey * ey * 0.8));
      }
      word = null;
    };

    // ---------- efek ----------
    const spawnParticle = (i: number, burst = 1) => {
      const x = cellX(i), y = cellY(i);
      const dx = x - W / 2, dy = y - H / 2;
      particles.push({
        x, y,
        vx: dx * 0.5 * burst + (Math.random() - 0.5) * 60,
        vy: dy * 0.5 * burst + (Math.random() - 0.5) * 60 - 10,
        z: 0,
        vz: 0.8 + Math.random() * 0.6,
        ch: CHARS[chars[i]],
        life: 0,
        max: 1.1 + Math.random() * 0.6,
      });
      // sel asal jadi "kosong" sejenak
      bright[i] = 0;
      chars[i] = randChar();
    };

    const startWord = (t: number) => {
      const text = WORDS[wordIdx++ % WORDS.length];
      if (text.length > cols - 4) return;
      const margin = Math.max(2, Math.floor(cols * 0.18));
      const span = Math.max(0, cols - text.length - margin * 2);
      const col = margin + Math.floor(Math.random() * (span + 1));
      const midRow = Math.floor(rows / 2);
      const row = Math.max(1, Math.min(rows - 2, midRow + Math.round((Math.random() - 0.5) * rows * 0.4)));
      const cells: number[] = [];
      const letters: string[] = [];
      [...text].forEach((ch, j) => {
        if (ch === " ") return;
        const i = row * cols + col + j;
        cells.push(i);
        letters.push(ch);
        lock[i] = cells.length - 1;
      });
      word = { cells, letters, start: t, hold: 2.2, row, c0: col, c1: col + text.length - 1 };
    };

    const releaseWord = () => {
      if (!word) return;
      for (const i of word.cells) {
        lock[i] = -1;
        flash[i] = 0.9;
      }
      word = null;
    };

    // ---------- input ----------
    const toLocal = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onMove = (e: PointerEvent) => {
      const p = toLocal(e);
      pointer.x = p.x;
      pointer.y = p.y;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };
    const onDown = (e: PointerEvent) => {
      const p = toLocal(e);
      if (reduce) return;
      waves.push({ x: p.x, y: p.y, t: performance.now() / 1000 });
      if (waves.length > 4) waves.shift();
      // karakter di dekat titik klik terbang keluar
      const c0 = Math.round((p.x - ox) / CELL_W), r0 = Math.round((p.y - oy) / CELL_H);
      for (let k = 0; k < 14; k++) {
        const c = c0 + Math.round((Math.random() - 0.5) * 6);
        const r = r0 + Math.round((Math.random() - 0.5) * 4);
        if (c >= 0 && c < cols && r >= 0 && r < rows) spawnParticle(r * cols + c, 1.6);
      }
    };
    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerleave", onLeave);
    wrap.addEventListener("pointerdown", onDown);

    // ---------- loop ----------
    let raf = 0;
    let visible = true;
    let last = performance.now() / 1000;

    const frame = () => {
      raf = requestAnimationFrame(frame);
      const t = performance.now() / 1000;
      const dt = Math.min(0.05, t - last);
      last = t;
      if (!n) return;

      // ganti karakter & target kecerahan secara acak
      const scramble = n * (reduce ? 0.04 : 0.7) * dt;
      for (let k = 0; k < scramble; k++) {
        const i = (Math.random() * n) | 0;
        if (lock[i] < 0) chars[i] = randChar();
      }
      const retarget = n * 0.3 * dt;
      for (let k = 0; k < retarget; k++) {
        const i = (Math.random() * n) | 0;
        target[i] = Math.pow(Math.random(), 1.6);
      }
      const ease = Math.min(1, dt * 3);
      const decay = Math.exp(-dt * 2.5);
      for (let i = 0; i < n; i++) {
        bright[i] += (target[i] - bright[i]) * ease;
        flash[i] *= decay;
      }

      // hujan cahaya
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
            if (k === 0 && lock[i] < 0 && Math.random() < 0.5) chars[i] = randChar();
          }
          if (head - drop.len > rows) drops.splice(d, 1);
        }
      }

      // kata tersembunyi
      if (!word && t > nextWordAt && !reduce) startWord(t);
      if (word) {
        const age = t - word.start;
        const total = word.letters.length * 0.07 + 0.4 + word.hold;
        if (age > total) {
          releaseWord();
          nextWordAt = t + 2.2 + Math.random() * 1.5;
        }
      }

      // karakter "melompat" keluar layar secara berkala
      if (!reduce && t > nextPopAt) {
        nextPopAt = t + 0.5 + Math.random() * 0.9;
        for (let tries = 0; tries < 20; tries++) {
          const i = (Math.random() * n) | 0;
          if (vig[i] > 0.7 && lock[i] < 0 && bright[i] > 0.5) {
            spawnParticle(i);
            break;
          }
        }
      }

      // lensa mouse muncul/hilang dengan halus
      pointer.inf += ((pointer.active ? 1 : 0) - pointer.inf) * Math.min(1, dt * 6);
      while (waves.length && t - waves[0].t > WAVE_LIFE) waves.shift();

      // kemiringan 3D mengikuti mouse
      if (!reduce) {
        const tx = pointer.active ? (pointer.x / W - 0.5) * 12 : 0;
        const ty = pointer.active ? -(pointer.y / H - 0.5) * 9 : 0;
        tilt.x += (tx - tilt.x) * Math.min(1, dt * 4);
        tilt.y += (ty - tilt.y) * Math.min(1, dt * 4);
        canvas.style.transform = `perspective(900px) rotateX(${tilt.y.toFixed(2)}deg) rotateY(${tilt.x.toFixed(2)}deg)`;
      }

      // ---------- render ----------
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.font = `500 ${FONT_SIZE}px ${FAMILY}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowBlur = 0;

      let glowCount = 0;
      const lensR2 = LENS_R * LENS_R;
      const wordAge = word ? t - word.start : 0;

      for (let i = 0; i < n; i++) {
        const a = vig[i];
        if (a < 0.02) continue;
        const x = cellX(i), y = cellY(i);
        let b = bright[i] * 0.85 + flash[i] + dropBoost[i];
        let s = 1, dx = 0, dy = 0;
        let ch = CHARS[chars[i]];

        // spotlight: redupkan sekitar kata supaya terbaca jelas
        if (word && lock[i] < 0) {
          const r = (i / cols) | 0, c = i % cols;
          if (Math.abs(r - word.row) <= 1 && c >= word.c0 - 2 && c <= word.c1 + 2) {
            const fade = Math.min(1, wordAge / 0.4);
            b *= 1 - 0.65 * fade;
          }
        }

        // lensa mouse: membesar, menyala, terdorong keluar
        if (pointer.inf > 0.01) {
          const ddx = x - pointer.x, ddy = y - pointer.y;
          const d2 = ddx * ddx + ddy * ddy;
          if (d2 < lensR2 * 4) {
            const f = Math.exp(-d2 / lensR2) * pointer.inf;
            b += f * 1.0;
            if (!reduce) {
              s += f * LENS_SCALE;
              const d = Math.sqrt(d2) || 1;
              dx = (ddx / d) * f * LENS_PUSH;
              dy = (ddy / d) * f * LENS_PUSH;
              if (lock[i] < 0 && Math.random() < f * dt * 10) chars[i] = randChar();
            }
          }
        }

        // gelombang kejut dari klik
        for (let w = 0; w < waves.length; w++) {
          const wave = waves[w];
          const age = t - wave.t;
          const ddx = x - wave.x, ddy = y - wave.y;
          const band = Math.abs(Math.sqrt(ddx * ddx + ddy * ddy) - age * WAVE_SPEED);
          if (band < 46) {
            const f = (1 - band / 46) * (1 - age / WAVE_LIFE);
            b += f * 1.1;
            s += f * 0.7;
            if (lock[i] < 0 && Math.random() < f * 0.25) chars[i] = randChar();
          }
        }

        // huruf kata yang sedang ter-decode
        if (lock[i] >= 0 && word) {
          const j = lock[i];
          const reveal = j * 0.07 + 0.4;
          if (wordAge < reveal) {
            ch = CHARS[randChar()];
            b = Math.max(b, 0.9);
          } else {
            ch = word.letters[j];
            const pop = Math.max(0, 1 - (wordAge - reveal) / 0.25);
            b = 1.55;
            s = Math.max(s, 1.15 + pop * 0.5);
          }
        }

        if (b > 1.15 || lock[i] >= 0) {
          glowList[glowCount++] = i; // digambar di pass glow
          continue;
        }
        ctx.globalAlpha = a;
        ctx.fillStyle = colorFor(b);
        ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * (x + dx), dpr * (y + dy));
        ctx.fillText(ch, 0, 0);
      }

      // pass glow (sel paling terang) — shadowBlur mahal, jadi hanya untuk sedikit sel
      ctx.shadowColor = "rgba(150,125,255,0.9)";
      for (let g = 0; g < glowCount; g++) {
        const i = glowList[g];
        const x = cellX(i), y = cellY(i);
        let b = bright[i] * 0.85 + flash[i] + dropBoost[i];
        let s = 1, dx = 0, dy = 0;
        let ch = CHARS[chars[i]];
        if (pointer.inf > 0.01) {
          const ddx = x - pointer.x, ddy = y - pointer.y;
          const d2 = ddx * ddx + ddy * ddy;
          const f = Math.exp(-d2 / lensR2) * pointer.inf;
          b += f;
          if (!reduce) {
            s += f * LENS_SCALE;
            const d = Math.sqrt(d2) || 1;
            dx = (ddx / d) * f * LENS_PUSH;
            dy = (ddy / d) * f * LENS_PUSH;
          }
        }
        for (const wave of waves) {
          const age = t - wave.t;
          const ddx = x - wave.x, ddy = y - wave.y;
          const band = Math.abs(Math.sqrt(ddx * ddx + ddy * ddy) - age * WAVE_SPEED);
          if (band < 46) {
            const f = (1 - band / 46) * (1 - age / WAVE_LIFE);
            b += f * 1.1;
            s += f * 0.7;
          }
        }
        if (lock[i] >= 0 && word) {
          const j = lock[i];
          const reveal = j * 0.07 + 0.4;
          if (wordAge >= reveal) {
            ch = word.letters[j];
            const pop = Math.max(0, 1 - (wordAge - reveal) / 0.25);
            b = 1.75;
            s = Math.max(s, 1.15 + pop * 0.5);
          } else {
            b = Math.max(b, 0.9);
          }
        }
        ctx.globalAlpha = Math.min(1, vig[i] + 0.25);
        ctx.shadowBlur = (lock[i] >= 0 ? 18 : 10) * dpr;
        ctx.fillStyle = colorFor(b);
        ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * (x + dx), dpr * (y + dy));
        ctx.fillText(ch, 0, 0);
      }

      // partikel: membesar seolah mendekat ke penonton ("keluar dari layar")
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
      wrap.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return (
    <div ref={wrapRef} className={`relative h-full w-full cursor-crosshair select-none ${className}`} aria-hidden>
      <canvas ref={canvasRef} className="absolute inset-0 will-change-transform" />
    </div>
  );
}
