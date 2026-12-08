// Shared drawing helpers for the chef scenes, aiming at a 16-bit console look: coloured outlines,
// dithered shading, cast shadows and 15-bit colour. Same canvas as the app's default stage.
import { createFrame, painterFor } from "../knight/vendor/pixelfx/src/core/index.js";
import { INK, color, ramp, tube as smoothTube } from "../knight/draw.mjs";

export { INK, color, ramp };
export const W = 220, H = 190, COUNTER = 142;

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** True on the share u (0 to 1) of pixels, in an ordered pattern. */
export const dithered = (x, y, u) => u > (BAYER[(Math.floor(y) & 3) * 4 + (Math.floor(x) & 3)] + 0.5) / 16;

/** A tone from a ramp at a fractional position, dithering between neighbours. */
export function shadeOf(tones, position, x, y) {
  const at = Math.max(0, Math.min(tones.length - 1, position)), low = Math.floor(at);
  // only the middle of each step is patterned, so flats stay clean
  const blend = Math.max(0, Math.min(1, (at - low - 0.3) / 0.4));
  return tones[dithered(x, y, blend) ? Math.min(tones.length - 1, low + 1) : low];
}

const STEPS = [0.82, 0.55, 0.15];
const checker = (x, y, { lit }) => (STEPS.some((s) => lit > s && lit - s < 0.09) && (Math.floor(x) + Math.floor(y)) & 1 ? 1 : 0);

/** The knight's rounded limb, with the tone steps broken up by a checker pattern. */
export const tube = (p, points, tones) => smoothTube(p, points, tones, checker);

const channel = (c, shift) => (c >>> shift) & 255;
/** Mix a colour towards another by k. */
export function blend(c, to, k) {
  const mixed = (shift) => Math.round(channel(c, shift) * (1 - k) + channel(to, shift) * k);
  return ((255 << 24) | (mixed(16) << 16) | (mixed(8) << 8) | mixed(0)) >>> 0;
}
const SHADE = color("#1c0c2c");

// draw on a spare layer and lay it over the scene, outlined in a darkened shade of each edge's own colour:
// lighter along the lit top and left, nearly black underneath
export function outlined(frame, drawShape) {
  const layer = createFrame(W, H);
  drawShape(painterFor(layer));
  const C = layer.color;
  const at = (x, y) => (x >= 0 && y >= 0 && x < W && y < H ? C[y * W + x] : 0);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (C[i]) {
        frame.color[i] = C[i];
        continue;
      }
      const under = at(x, y - 1) || at(x - 1, y), over = at(x, y + 1) || at(x + 1, y);
      if (under) frame.color[i] = blend(under, SHADE, 0.78);
      else if (over) frame.color[i] = blend(over, SHADE, 0.55);
    }
}

/** Draw something so that it throws a shadow (dx, dy) onto whatever is already behind it. */
export function withShadow(frame, dx, dy, draw, strength = 0.32) {
  const layer = createFrame(W, H);
  draw(layer);
  const C = layer.color;
  for (let y = 0; y < H - dy; y++)
    for (let x = 0; x < W - dx; x++) {
      const target = (y + dy) * W + x + dx;
      if (C[y * W + x] && frame.color[target]) frame.color[target] = blend(frame.color[target], SHADE, strength);
    }
  for (let i = 0; i < C.length; i++) if (C[i]) frame.color[i] = C[i];
}

/** The last pass over a finished picture: dithered corner shading, then 15-bit colour. */
export function consoleFinish(rgba) {
  const night = [28, 12, 44];
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4, edge = Math.max(0, Math.hypot((x - 110) / 130, (y - 85) / 115) - 0.62);
      const level = Math.min(4, Math.floor(edge * 8 + (dithered(x, y, (edge * 8) % 1) ? 1 : 0)));
      for (let c = 0; c < 3; c++) rgba[i + c] = (Math.round(rgba[i + c] * (1 - level * 0.09) + night[c] * level * 0.09) >> 3) << 3;
    }
  return rgba;
}
