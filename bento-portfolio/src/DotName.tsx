import React, { useEffect, useRef } from 'react';

/**
 * Single-stroke vector skeletons for A–Z, 0–9, and basic punctuation.
 * Coordinates are normalized in [0..1, 0..1] per character box,
 * ordered in natural handwriting/write-on stroke direction.
 */
const GLYPH_STROKES: Record<string, number[][][]> = {
  "'": [[[0.5, 0.04], [0.5, 0.26]]],
  A: [[[0.04, 0.96], [0.50, 0.04], [0.96, 0.96]], [[0.22, 0.64], [0.78, 0.64]]],
  B: [
    [[0.10, 0.96], [0.10, 0.04], [0.68, 0.04], [0.86, 0.16], [0.86, 0.36], [0.68, 0.48], [0.10, 0.48]],
    [[0.68, 0.48], [0.90, 0.60], [0.90, 0.84], [0.70, 0.96], [0.10, 0.96]],
  ],
  C: [[[0.92, 0.18], [0.74, 0.04], [0.28, 0.04], [0.08, 0.22], [0.08, 0.78], [0.28, 0.96], [0.74, 0.96], [0.92, 0.82]]],
  D: [[[0.10, 0.96], [0.10, 0.04], [0.60, 0.04], [0.88, 0.24], [0.88, 0.76], [0.60, 0.96], [0.10, 0.96]]],
  E: [[[0.92, 0.04], [0.08, 0.04], [0.08, 0.96], [0.92, 0.96]], [[0.08, 0.50], [0.76, 0.50]]],
  F: [[[0.92, 0.04], [0.08, 0.04], [0.08, 0.96]], [[0.08, 0.50], [0.76, 0.50]]],
  G: [
    [[0.92, 0.18], [0.74, 0.04], [0.28, 0.04], [0.08, 0.22], [0.08, 0.78], [0.28, 0.96], [0.76, 0.96], [0.92, 0.82], [0.92, 0.52], [0.54, 0.52]],
  ],
  H: [[[0.10, 0.04], [0.10, 0.96]], [[0.90, 0.04], [0.90, 0.96]], [[0.10, 0.50], [0.90, 0.50]]],
  I: [[[0.26, 0.04], [0.74, 0.04]], [[0.50, 0.04], [0.50, 0.96]], [[0.26, 0.96], [0.74, 0.96]]],
  J: [[[0.24, 0.04], [0.86, 0.04]], [[0.66, 0.04], [0.66, 0.76], [0.50, 0.96], [0.24, 0.96], [0.10, 0.80]]],
  K: [[[0.12, 0.04], [0.12, 0.96]], [[0.88, 0.04], [0.12, 0.54]], [[0.38, 0.38], [0.90, 0.96]]],
  L: [[[0.12, 0.04], [0.12, 0.96], [0.90, 0.96]]],
  M: [[[0.06, 0.96], [0.06, 0.04], [0.50, 0.56], [0.94, 0.04], [0.94, 0.96]]],
  N: [[[0.10, 0.96], [0.10, 0.04], [0.90, 0.96], [0.90, 0.04]]],
  O: [[[0.50, 0.04], [0.20, 0.08], [0.08, 0.28], [0.08, 0.72], [0.20, 0.92], [0.50, 0.96], [0.80, 0.92], [0.92, 0.72], [0.92, 0.28], [0.80, 0.08], [0.50, 0.04]]],
  P: [[[0.10, 0.96], [0.10, 0.04], [0.70, 0.04], [0.90, 0.16], [0.90, 0.38], [0.70, 0.50], [0.10, 0.50]]],
  Q: [
    [[0.50, 0.04], [0.20, 0.08], [0.08, 0.28], [0.08, 0.72], [0.20, 0.92], [0.50, 0.96], [0.80, 0.92], [0.92, 0.72], [0.92, 0.28], [0.80, 0.08], [0.50, 0.04]],
    [[0.58, 0.66], [0.94, 0.98]],
  ],
  R: [
    [[0.08, 0.96], [0.08, 0.04], [0.70, 0.04], [0.90, 0.16], [0.90, 0.38], [0.70, 0.50], [0.08, 0.50]],
    [[0.46, 0.50], [0.92, 0.96]],
  ],
  S: [[[0.92, 0.14], [0.78, 0.04], [0.22, 0.04], [0.08, 0.16], [0.08, 0.36], [0.22, 0.48], [0.78, 0.52], [0.92, 0.64], [0.92, 0.84], [0.78, 0.96], [0.22, 0.96], [0.08, 0.86]]],
  T: [[[0.04, 0.04], [0.96, 0.04]], [[0.50, 0.04], [0.50, 0.96]]],
  U: [[[0.10, 0.04], [0.10, 0.74], [0.26, 0.96], [0.74, 0.96], [0.90, 0.74], [0.90, 0.04]]],
  V: [[[0.06, 0.04], [0.50, 0.96], [0.94, 0.04]]],
  W: [[[0.02, 0.04], [0.24, 0.96], [0.50, 0.32], [0.76, 0.96], [0.98, 0.04]]],
  X: [[[0.08, 0.04], [0.92, 0.96]], [[0.92, 0.04], [0.08, 0.96]]],
  Y: [[[0.06, 0.04], [0.50, 0.52], [0.94, 0.04]], [[0.50, 0.52], [0.50, 0.96]]],
  Z: [[[0.08, 0.04], [0.92, 0.04], [0.08, 0.96], [0.92, 0.96]]],
  0: [
    [[0.50, 0.04], [0.22, 0.12], [0.12, 0.34], [0.12, 0.66], [0.22, 0.88], [0.50, 0.96], [0.78, 0.88], [0.88, 0.66], [0.88, 0.34], [0.78, 0.12], [0.50, 0.04]],
    [[0.22, 0.80], [0.78, 0.20]],
  ],
  1: [[[0.26, 0.20], [0.52, 0.04], [0.52, 0.96]], [[0.24, 0.96], [0.80, 0.96]]],
  2: [[[0.12, 0.24], [0.28, 0.04], [0.72, 0.04], [0.88, 0.20], [0.88, 0.40], [0.12, 0.96], [0.90, 0.96]]],
  3: [[[0.14, 0.16], [0.30, 0.04], [0.74, 0.04], [0.88, 0.18], [0.88, 0.36], [0.68, 0.48], [0.40, 0.48]], [[0.68, 0.48], [0.90, 0.62], [0.90, 0.82], [0.74, 0.96], [0.28, 0.96], [0.12, 0.84]]],
  4: [[[0.72, 0.96], [0.72, 0.04], [0.08, 0.66], [0.94, 0.66]]],
  5: [[[0.88, 0.04], [0.16, 0.04], [0.12, 0.46], [0.66, 0.46], [0.88, 0.60], [0.88, 0.82], [0.70, 0.96], [0.26, 0.96], [0.10, 0.84]]],
  6: [[[0.84, 0.12], [0.64, 0.04], [0.30, 0.04], [0.12, 0.28], [0.12, 0.78], [0.30, 0.96], [0.72, 0.96], [0.88, 0.80], [0.88, 0.60], [0.70, 0.48], [0.12, 0.48]]],
  7: [[[0.08, 0.04], [0.92, 0.04], [0.36, 0.96]]],
  8: [
    [[0.50, 0.48], [0.24, 0.42], [0.14, 0.26], [0.26, 0.04], [0.74, 0.04], [0.86, 0.26], [0.76, 0.42], [0.50, 0.48]],
    [[0.50, 0.48], [0.18, 0.58], [0.10, 0.78], [0.26, 0.96], [0.74, 0.96], [0.90, 0.78], [0.82, 0.58], [0.50, 0.48]],
  ],
  9: [[[0.88, 0.50], [0.30, 0.50], [0.12, 0.36], [0.12, 0.18], [0.28, 0.04], [0.70, 0.04], [0.88, 0.22], [0.88, 0.74], [0.70, 0.96], [0.32, 0.96], [0.16, 0.88]]],
  '-': [[[0.18, 0.52], [0.82, 0.52]]],
  '.': [[[0.48, 0.90], [0.52, 0.90]]],
  '!': [[[0.50, 0.04], [0.50, 0.68]], [[0.50, 0.90], [0.50, 0.94]]],
};

const GLYPH_WIDTHS: Record<string, number> = {
  "'": 0.3,
  I: 0.54, M: 0.98, W: 1.02, '!': 0.30, '.': 0.30, ' ': 0.52,
};

/**
 * Resamples a polyline into evenly spaced points by exact arc length.
 */
function resamplePolyline(pts: number[][], spacing: number) {
  if (pts.length < 2) return pts.map(([x, y]) => ({ x, y }));
  const cumLen = [0];
  for (let i = 1; i < pts.length; i++) {
    cumLen.push(cumLen[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  }
  const totalLen = cumLen[cumLen.length - 1];
  if (totalLen === 0) return [{ x: pts[0][0], y: pts[0][1] }];

  const count = Math.max(1, Math.round(totalLen / spacing));
  const step = totalLen / count;
  const result: { x: number; y: number }[] = [];
  let seg = 0;

  for (let i = 0; i <= count; i++) {
    const targetDist = i * step;
    while (seg < cumLen.length - 2 && cumLen[seg + 1] < targetDist) seg++;
    const segLen = cumLen[seg + 1] - cumLen[seg] || 1;
    const t = (targetDist - cumLen[seg]) / segLen;
    result.push({
      x: pts[seg][0] + (pts[seg + 1][0] - pts[seg][0]) * t,
      y: pts[seg][1] + (pts[seg + 1][1] - pts[seg][1]) * t,
    });
  }
  return result;
}

/**
 * DotName: writes a name in white dots, slowly, then holds perfectly still.
 * Fill a sized parent: <div style={{ height: 320 }}><DotName text="ESWAR" /></div>
 */
type Props = {
  text?: string;
  dotStaggerMs?: number;
  letterPauseMs?: number;
  className?: string;
};

export default function DotName({
  text = 'ESWAR',
  dotStaggerMs = 35,
  letterPauseMs = 90,
  className = '',
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const FADE = 280;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clean =
      text
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/\u2019/g, "'")
        .toUpperCase()
        .split('')
        .filter((ch) => ch === ' ' || GLYPH_STROKES[ch])
        .join('')
        .trim()
        .replace(/ +/g, ' ') || 'ESWAR';

    let dots: { x: number; y: number; at: number }[] = [];
    let radius = 4;
    let end = 0;
    let frame = 0;
    let width = 0;
    let height = 0;
    const start = performance.now();

    function draw(now: number) {
      const hold = 600;
      // Reuse the stroke timeline at a faster pace for the outgoing dots.
      const eraseStart = end + hold;
      const erasePace = 0.45;
      const cycle = eraseStart + (end - FADE) * erasePace + FADE;
      const t = still ? end : Math.max(0, now - start) % cycle;
      ctx!.clearRect(0, 0, width, height);
      ctx!.fillStyle = '#fff';
      for (const d of dots) {
        if (t < d.at) break;
        const fadeEnd = eraseStart + d.at * erasePace + FADE;
        if (t >= fadeEnd) continue;
        const progress = Math.min(1, (t - d.at) / FADE, (fadeEnd - t) / FADE);
        ctx!.globalAlpha = progress * progress * (3 - 2 * progress);
        ctx!.beginPath();
        ctx!.arc(d.x, d.y, radius, 0, Math.PI * 2);
        ctx!.fill();
      }
      if (!still && dots.length) frame = requestAnimationFrame(draw);
    }

    function layout() {
      width = canvas!.clientWidth;
      height = canvas!.clientHeight;
      if (!width || !height) return;
      const dpr = window.devicePixelRatio || 1;
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      const widthOf = (ch: string) => GLYPH_WIDTHS[ch] || 0.78;
      const unitsOf = (line: string) =>
        line.split('').reduce((n, ch) => n + widthOf(ch), 0) + 0.24 * (line.length - 1);
      const lines = width < 640 ? clean.split(' ') : [clean];
      const blockUnits = lines.length * 1.35 - 0.35;
      const size = Math.min(
        (width * 0.60) / Math.max(...lines.map(unitsOf)),
        Math.min(height * 0.46, 150) / blockUnits,
      );
      const spacing = Math.max(3.5, size * 0.145);
      radius = Math.max(1.1, spacing * 0.28);

      dots = [];
      let at = 260;
      lines.forEach((line, row) => {
        let x = (width - unitsOf(line) * size) / 2;
        const y = (height - size * blockUnits) / 2 + row * size * 1.35;
        line.split('').forEach((ch) => {
          const w = widthOf(ch) * size;
          (GLYPH_STROKES[ch] || []).forEach((stroke) => {
            const pts = stroke.map(([nx, ny]) => [x + nx * w, y + ny * size]);
            resamplePolyline(pts, spacing).forEach((p) => {
              if (dots.some((d) => Math.hypot(d.x - p.x, d.y - p.y) < spacing * 0.62)) return;
              dots.push({ ...p, at });
              at += dotStaggerMs;
            });
          });
          x += w + 0.24 * size;
          at += letterPauseMs;
        });
      });
      end = (dots.at(-1)?.at ?? 0) + FADE;

      cancelAnimationFrame(frame);
      draw(performance.now()); // Redraw at once so resizing never blinks.
    }

    const observer = new ResizeObserver(layout);
    observer.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [text, dotStaggerMs, letterPauseMs]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={text}
      className={className}
      style={{ display: 'block', width: '100%', height: '100%', background: '#000' }}
    />
  );
}
