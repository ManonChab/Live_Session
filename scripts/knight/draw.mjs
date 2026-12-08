// Shared drawing helpers: colours, shaded volumes and ink-outlined layers.
import { createFrame, painterFor, hex } from "./vendor/pixelfx/src/core/index.js";

export const W = 248, H = 120, FLOOR = 104;
export const color = (c) => hex(c) >>> 0;
export const ramp = (...colors) => colors.map(color);
export const INK = color("#0e0c14");

// draw on a spare layer, ring it with ink, and lay it over the scene
export function outlined(frame, drawShape) {
  const layer = createFrame(frame.w, frame.h);
  drawShape(painterFor(layer));
  const C = layer.color;
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      if (C[i]) frame.color[i] = C[i];
      else if (C[i - 1] || C[i + 1] || C[i - W] || C[i + W]) frame.color[i] = INK;
    }
}

const LIGHT = [-0.5, -0.7, 0.51];

/**
 * A rounded limb through points [x, y, radius], lit from the upper left. tones run lit to dark;
 * texture(x, y, tone) may shift a pixel's tone (scales, plates).
 */
export function tube(p, points, tones, texture) {
  const reach = Math.max(...points.map((q) => q[2]));
  const xs = points.map((q) => q[0]), ys = points.map((q) => q[1]);
  p.shade(Math.min(...xs) - reach, Math.min(...ys) - reach, Math.max(...xs) + reach, Math.max(...ys) + reach, (x, y) => {
    let best = null;
    for (let i = 0; i < points.length - 1; i++) {
      const [ax, ay, ar] = points[i], [bx, by, br] = points[i + 1], dx = bx - ax, dy = by - ay;
      const u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
      const r = ar + (br - ar) * u, ox = x - ax - dx * u, oy = y - ay - dy * u, d = Math.hypot(ox, oy) / r;
      if (d <= 1 && (!best || d < best.d)) best = { d, nx: ox / r, ny: oy / r };
    }
    if (!best) return;
    const lit = best.nx * LIGHT[0] + best.ny * LIGHT[1] + Math.sqrt(Math.max(0, 1 - best.d * best.d)) * LIGHT[2];
    let tone = lit > 0.82 ? 0 : lit > 0.55 ? 1 : lit > 0.15 ? 2 : 3;
    if (texture) tone += texture(x, y, { ...best, lit });
    return tones[Math.max(0, Math.min(tones.length - 1, tone))];
  });
}
