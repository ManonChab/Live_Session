// A night forest in four layers: sky, far treeline, pines, grassy ground. Each layer repeats, so it can scroll.
import { Rng } from "./vendor/pixelfx/src/core/index.js";
import { W, H, FLOOR, color, ramp } from "./draw.mjs";

const SKY = ramp("#0d1026", "#121733", "#182142", "#1f2d50", "#293d5e", "#36506a");
const MOON = ramp("#f4f1dc", "#cfd3c4"), STAR = color("#aab6d8");
const FAR = color("#1c2f45");
const PINE = ramp("#2c5a52", "#1f4542", "#163233", "#102527"), TRUNK = ramp("#4a3640", "#2e222c");
const GRASS = ramp("#6c9a4e", "#46743f", "#2e5236"), SOIL = ramp("#3a2c30", "#2c2127", "#201920"), PEBBLE = color("#5c5462");
const FLOWER = ramp("#e8d27a", "#c8a0d8");

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dithered = (x, y, u) => u > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

// a strip `period` wide whose drawing wraps round the seam
function strip(period, draw) {
  const data = new Uint32Array(period * H);
  const put = (x, y, c) => {
    const xx = ((Math.round(x) % period) + period) % period, yy = Math.round(y);
    if (yy >= 0 && yy < H) data[yy * period + xx] = c;
  };
  draw(put);
  return { period, data };
}

// tiers of drooping boughs, lit from the left
function pine(put, rng, x, base, height, half, tones) {
  const tiers = 5;
  for (let y = base - 7; y < base; y++) for (let dx = -2; dx <= 1; dx++) put(x + dx, y, TRUNK[dx < 0 ? 0 : 1]);
  for (let tier = tiers - 1; tier >= 0; tier--) {
    const top = base - height + (tier * (height - 8)) / tiers, tall = (height - 8) / tiers + 5, wide = half * (0.35 + (0.65 * (tier + 1)) / tiers);
    for (let row = 0; row < tall; row++) {
      const span = (wide * (row + 1)) / tall;
      for (let dx = -Math.ceil(span); dx <= span; dx++) {
        const ragged = row > tall - 3 && rng.next() < 0.4;
        if (ragged) continue;
        const shade = row > tall - 3 ? 3 : dx < -span * 0.45 ? 0 : dx < span * 0.2 ? 1 : 2;
        put(x + dx, top + row, tones[rng.next() < 0.12 ? Math.min(3, shade + 1) : shade]);
      }
    }
  }
}

const sky = strip(W, (put) => {
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const band = (y / FLOOR) * (SKY.length - 1), i = Math.min(SKY.length - 2, Math.floor(band));
      put(x, y, SKY[dithered(x, y, band - i) ? i + 1 : i]);
    }
  const rng = new Rng(11);
  for (let i = 0; i < 45; i++) put(rng.int(0, W - 1), rng.int(2, 48), STAR);
  for (let dy = -9; dy <= 9; dy++)
    for (let dx = -9; dx <= 9; dx++) {
      // half a pixel over the radius: an exact radius leaves a lone pixel poking out on each side
      if (dx * dx + dy * dy > 9.5 * 9.5) continue;
      const crater = (dx - 3) ** 2 + (dy + 2) ** 2 < 6 || (dx + 3) ** 2 + (dy - 3) ** 2 < 4 || dx + dy > 8;
      put(124 + dx, 22 + dy, MOON[crater ? 1 : 0]);
    }
});

const far = strip(58, (put) => {
  for (const [x, height] of [[4, 40], [15, 52], [27, 36], [36, 48], [49, 44]])
    for (let y = FLOOR - height; y < FLOOR; y++) {
      const span = ((y - (FLOOR - height)) * 0.2 + (y % 5) * 0.8) | 0;
      for (let dx = -span; dx <= span; dx++) put(x + dx, y, FAR);
    }
  for (let y = FLOOR - 14; y < FLOOR; y++) for (let x = 0; x < 58; x++) put(x, y, FAR);
});

const near = strip(116, (put) => {
  const rng = new Rng(5);
  for (const [x, height, half] of [[8, 62, 13], [37, 44, 10], [62, 74, 15], [92, 52, 12]]) pine(put, rng, x, FLOOR, height, half, PINE);
  for (let x = 0; x < 116; x += 3) {
    const r = 2 + rng.int(0, 3);
    for (let dy = -r; dy <= 0; dy++) for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r) put(x + dx, FLOOR + dy, PINE[dx + dy < -r * 0.5 ? 1 : 2]);
  }
});

const ground = strip(W, (put) => {
  const rng = new Rng(23);
  for (let y = FLOOR; y < H; y++)
    for (let x = 0; x < W; x++) {
      const depth = y - FLOOR;
      put(x, y, depth === 0 ? GRASS[0] : depth < 3 ? GRASS[1] : depth < 4 + (x % 7 < 3 ? 1 : 0) ? GRASS[2] : SOIL[depth < 8 ? 0 : depth < 12 ? 1 : 2]);
    }
  for (let i = 0; i < 80; i++) {
    const x = rng.int(0, W - 1), tall = rng.int(1, 3);
    for (let k = 1; k <= tall; k++) put(x + (k > 2 ? 1 : 0), FLOOR - k, GRASS[k === tall ? 0 : 1]);
  }
  for (let i = 0; i < 26; i++) {
    const x = rng.int(0, W - 1), y = rng.int(FLOOR + 6, H - 3);
    put(x, y, PEBBLE), put(x + 1, y, PEBBLE), put(x, y + 1, SOIL[2]), put(x + 1, y + 1, SOIL[2]);
  }
  for (let i = 0; i < 12; i++) put(rng.int(0, W - 1), FLOOR - 1, FLOWER[i % 2]);
});

/** The backdrop at time t of a loop `lap` seconds long; running = false keeps it still. */
export function forest(t, lap, running) {
  const out = new Uint32Array(W * H);
  for (const layer of [sky, far, near, ground]) {
    // one whole repeat per lap (none for the sky), so the loop closes without a jump
    const offset = running && layer !== sky ? Math.round((t / lap) * layer.period) : 0;
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const c = layer.data[y * layer.period + ((((x - offset) % layer.period) + layer.period) % layer.period)];
        if (c) out[y * W + x] = c;
      }
  }
  return out;
}
