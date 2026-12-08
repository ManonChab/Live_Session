// The chef's three companion states: wiping the counter, chopping and tossing, and a stove fire.
import { createFrame, clearFrame, composite, painterFor, mix } from "../knight/vendor/pixelfx/src/core/index.js";
import { noiseFor, flameTongue, smokePuff, ember, looped, BIG_LAYERS, BACK_LAYERS } from "../knight/vendor/pixelfx/src/fx/fire/_lib.js";
import { W, H, COUNTER, color, ramp, tube, outlined, withShadow, blend, consoleFinish } from "./draw.mjs";
import { drawBackWall, drawCounter, drawPlant } from "./kitchen.mjs";
import { drawChef, drawReachingArm } from "./chef.mjs";

export const FPS = 15, LAP = 3;
export { W, H };

const STEEL = ramp("#f4f8ff", "#bcc7da", "#8390ab", "#566079", "#39415a");
const WOOD = ramp("#d9a066", "#b4743a", "#8a5230", "#5a3220");
const COPPER = ramp("#ffb890", "#e0805a", "#b4543c", "#7a3028");
const SAUCE = color("#d0442c"), SAUCE_LIT = color("#f47a48"), STEAM = color("#f4ecec");
const CARROT = color("#f48a2a"), CARROT_LIT = color("#ffc060"), GREEN = color("#6cb848"), PEA = color("#9ad860");
const SWEAT = color("#9fe0ff"), SPARKLE = color("#fff3a6");
const CHECK_CLOTH = ramp("#fcf4e4", "#8cc0d8", "#4c80b0"), NOTE = color("#6c3c94"), WET = color("#fff8e0");
const FIRE = ramp("#fff6c8", "#ffe880", "#ffc83d", "#ff9a2a", "#f87020", "#e04418", "#b82818", "#7a1a14", "#4a1210");
const NOISE = noiseFor(LAP);

const ease = (u) => u * u * (3 - 2 * u);
const mixPoint = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
// a point on a track of [time, [x, y]] keys, easing between them
function along(track, t) {
  for (let i = 1; i < track.length; i++)
    if (t < track[i][0]) return mixPoint(track[i - 1][1], track[i][1], ease((t - track[i - 1][0]) / (track[i][0] - track[i - 1][0])));
  return track.at(-1)[1];
}

function steam(frame, x, y, t, count, spread) {
  const p = painterFor(frame);
  looped(t, LAP, count, 40 + x, (r) => ({ x: r.range(-spread, spread), vy: r.range(14, 24), life: r.range(1, 1.6), s: r.range(2, 3.6), ph: r.range(0, 6) }),
    (q, age) => p.disc(x + q.x + Math.sin(age * 3 + q.ph) * 3, y - age * q.vy, q.s * (0.7 + age * 0.5), STEAM, 0.6 * Math.min(1, age * 5) * (1 - age / q.life)));
}

const POT = [54, 128];
function pot(frame) {
  const [x, y] = POT;
  withShadow(frame, 6, 3, (layer) => outlined(layer, (p) => {
    p.poly([[x - 22, y], [x + 22, y], [x + 18, y + 22], [x - 18, y + 22]], (px) => COPPER[px < x - 11 ? 0 : px < x + 6 ? 1 : px < x + 15 ? 2 : 3]);
    p.ellipse(x, y, 22, 5, COPPER[0]);
    p.ellipse(x, y, 19, 3.5, SAUCE);
    p.ellipse(x - 5, y - 1, 7, 1.2, SAUCE_LIT);
    for (const side of [-1, 1]) p.rect(x + side * 24 - 3, y + 4, 6, 4, COPPER[2]);
    p.rect(x - 15, y + 7, 2, 11, COPPER[0]);
    p.line(x - 19, y + 17, x + 18, y + 17, COPPER[3]);
  }));
}
function sparkle(p, x, y, r, c) {
  p.line(x - r, y, x + r, y, c);
  p.line(x, y - r, x, y + r, c);
}
// a checked dishcloth, bunched under the hand
const cloth = (frame, [hx, hy]) =>
  outlined(frame, (p) => {
    p.poly([[hx - 13, hy], [hx - 5, hy - 4], [hx + 10, hy - 2], [hx + 14, hy + 4], [hx + 3, hy + 7], [hx - 10, hy + 6]], (x, y) => {
      const stripes = (Math.floor((x - hx + 40) / 4) % 2) + (Math.floor((y - hy + 40) / 3) % 2);
      return CHECK_CLOTH[stripes];
    });
  });
function note(frame, x, y) {
  outlined(frame, (p) => {
    p.ellipse(x - 2, y + 7, 3, 2.2, NOTE);
    p.rect(x, y - 3, 2, 10, NOTE);
    p.tri(x + 1, y - 4, x + 7, y + 1, x + 1, y + 1, NOTE);
  });
}

// ---- idle: wiping the counter, humming, while the sauce simmers
const SWIPE = LAP / 2;
function idle(frame, t) {
  const swing = Math.sin((t / SWIPE) * Math.PI * 2), humming = t >= 1.6 && t < 2.6;
  // the whole body leans into each stroke
  const pose = { x: 108 + Math.round(swing * 9), y: 74 + Math.round(Math.abs(swing)), eyes: humming ? "closed" : "open", mouth: "smile" };
  const hand = [pose.x + 22 + swing * 18, 148];
  drawBackWall(frame);
  drawPlant(frame);
  drawChef(frame, { ...pose, left: [pose.x - 30, 134] });
  drawCounter(frame);
  pot(frame);
  steam(frame, POT[0], POT[1] - 5, t, 14, 10);
  // a damp shine trails behind the cloth
  const p = painterFor(frame);
  for (let lag = 1; lag <= 5; lag++) {
    const past = Math.sin(((t - lag * 0.06) / SWIPE) * Math.PI * 2);
    const x = 130 + Math.round(past * 9) + past * 18;
    p.disc(x, 150, 6 - lag * 0.6, WET, 0.3 - lag * 0.045);
  }
  drawReachingArm(frame, pose, hand, cloth);
  const shine = painterFor(frame);
  // the clean spot glints as the cloth leaves it
  if (swing > 0.55) sparkle(shine, 104, 148, 3, SPARKLE);
  if (swing < -0.55) sparkle(shine, 160, 149, 3, SPARKLE);
  if (humming) {
    const age = t - 1.6;
    note(frame, 143 + Math.round(Math.sin(age * 5) * 3), 66 - age * 24);
  }
}

// ---- working: five quick chops, then a flip of the pan
const CHOP_END = 1.8, CHOP = CHOP_END / 6, BOARD = [124, 146];
function board(frame, cuts) {
  outlined(frame, (p) => {
    p.poly([[86, 143], [164, 143], [170, 153], [80, 153]], WOOD[0]);
    p.rect(80, 153, 90, 3, WOOD[2]);
    // the carrot gets shorter and the slices pile up
    tube(p, [[100, 147, 4.5], [134 - cuts * 3, 147, 3]], [CARROT_LIT, CARROT, CARROT, COPPER[2]]);
    p.line(100, 145, 92, 141, GREEN);
    p.line(100, 147, 90, 146, PEA);
    for (let i = 0; i < cuts; i++) {
      p.ellipse(141 + i * 5, 148 + (i % 2) * 2, 2.6, 3, CARROT);
      p.px(141 + i * 5, 147 + (i % 2) * 2, CARROT_LIT);
    }
  });
}
const knife = (frame, [hx, hy]) =>
  outlined(frame, (p) => {
    p.poly([[hx - 4, hy + 1], [hx - 30, hy + 4], [hx - 24, hy + 11], [hx - 4, hy + 9]], STEEL[1]);
    p.line(hx - 30, hy + 4, hx - 4, hy + 2, STEEL[0]);
    p.line(hx - 24, hy + 10, hx - 4, hy + 8, STEEL[3]);
    tube(p, [[hx - 5, hy + 3, 2.8], [hx + 8, hy + 2, 2.8]], WOOD.slice(1));
  });
const pan = (tilt) => (frame, [hx, hy]) =>
  outlined(frame, (p) => {
    tube(p, [[hx, hy, 2.6], [hx - 18, hy + tilt, 2.6]], STEEL.slice(2));
    p.poly([[hx - 52, hy - 4 + tilt * 2], [hx - 16, hy - 4 + tilt], [hx - 21, hy + 6 + tilt], [hx - 47, hy + 6 + tilt * 2]], (x) => STEEL[x < hx - 40 ? 2 : 3]);
    p.line(hx - 52, hy - 4 + tilt * 2, hx - 16, hy - 4 + tilt, STEEL[0]);
    p.line(hx - 50, hy - 3 + tilt * 2, hx - 18, hy - 3 + tilt, STEEL[1]);
    p.line(hx - 45, hy + 1 + tilt * 2, hx - 30, hy + 1 + tilt * 1.4, STEEL[1]);
    p.line(hx - 46, hy + 5 + tilt * 2, hx - 22, hy + 5 + tilt, STEEL[4]);
  });
const FOOD = [[-14, 62, CARROT], [-6, 78, GREEN], [1, 70, CARROT_LIT], [8, 56, PEA], [13, 66, CARROT], [-1, 84, SAUCE]];

function working(frame, t) {
  const chopping = t < CHOP_END;
  drawBackWall(frame);
  drawPlant(frame);
  if (chopping) {
    const phase = (t % CHOP) / CHOP, lift = phase < 0.65 ? ease(phase / 0.65) : 1 - (phase - 0.65) / 0.35;
    const cuts = Math.min(5, Math.floor(t / CHOP));
    drawChef(frame, { x: 110, y: 70 + (lift < 0.25 ? 2 : 0), eyes: "focus", mouth: "flat", left: [89, 138], right: [148 - cuts * 2, 136 - lift * 20], rightHeld: knife });
    drawCounter(frame);
    board(frame, cuts);
    const p = painterFor(frame);
    if (phase < 0.2 && t > CHOP * 0.5) for (const [dx, dy] of [[-8, -7], [0, -10], [8, -6]]) p.line(122 + dx, 142 + dy, 122 + dx * 1.4, 142 + dy * 1.4, SPARKLE);
    return;
  }
  const u = (t - CHOP_END) / (LAP - CHOP_END);
  // dip, flick up, catch, settle
  const hand = along([[0, [168, 122]], [0.2, [168, 130]], [0.34, [166, 106]], [0.55, [168, 118]], [0.78, [168, 126]], [1, [168, 122]]], u);
  const flying = u > 0.28 && u < 0.82, air = (u - 0.28) / 0.54;
  drawChef(frame, { x: 110, y: 70, eyes: flying ? "open" : "focus", mouth: flying ? "smile" : "flat", left: [70, 132], right: hand, rightHeld: pan(u > 0.26 && u < 0.45 ? -5 : 0) });
  drawCounter(frame);
  board(frame, 5);
  outlined(frame, (p) => {
    FOOD.forEach(([dx, height, c], i) => {
      const rise = flying ? Math.sin(Math.min(1, air * (1 + i * 0.03)) * Math.PI) : 0;
      const x = hand[0] - 32 + dx * (1 + rise * 0.5), y = hand[1] - 6 - rise * height;
      // a chunk with a lit corner and a shaded underside
      p.rect(x - 2, y - 2, 5, 5, c);
      p.rect(x - 2, y - 2, 2, 2, blend(c, color("#fff8d0"), 0.55));
      p.rect(x - 1, y + 2, 4, 1, blend(c, color("#1c0c2c"), 0.4));
      p.px(x + 2, y - 2, 0);
    });
  });
}

// ---- error: the stove goes up and so does the chef
function flames(frame, t, x, y, height, width, count, seed, layers) {
  const p = painterFor(frame), N = (rate, s = 0, off = 0) => NOISE(t, rate, s, off);
  for (let i = 0; i < count; i++) {
    const at = count > 1 ? i / (count - 1) - 0.5 : 0, n = seed + i * 13;
    const tall = height * (1 - Math.abs(at) * 0.7) * (0.85 + 0.25 * N(3.3, n));
    flameTongue(p, x + at * width, y + Math.abs(at) * 4, tall, 4 + height * 0.09, N(2.2, n + 40) * 5, N, n, FIRE, layers);
  }
  p.glow(x, y - height * 0.4, height * 1.2, FIRE[3], 0.45);
}
function error(frame, t) {
  const shake = Math.round(Math.sin(t * Math.PI * 12) * 2), flail = Math.sin(t * Math.PI * 8);
  const p = painterFor(frame);
  drawBackWall(frame);
  flames(frame, t, 182, 111, 78, 62, 9, 100, BACK_LAYERS);
  flames(frame, t, 186, 113, 54, 44, 6, 300, BIG_LAYERS);
  looped(t, LAP, 40, 7, (r) => ({ x: r.range(140, 214), life: r.range(1.6, 2.6), s: r.range(5, 9), vx: -r.range(8, 30) }),
    (q, age) => smokePuff(painterFor(frame), q.x + q.vx * age, 62 - age * 22, 1 - age / q.life, q.s, mix(color("#3a323c"), FIRE[7], 0.2), true, 1));
  drawChef(frame, {
    x: 100 + shake, y: 72, eyes: "wide", mouth: "scream", hatLift: 6 + Math.round(Math.abs(flail) * 5),
    left: [56 + shake - flail * 6, 62 + flail * 10], right: [146 + shake - flail * 6, 62 - flail * 10],
  });
  drawCounter(frame);
  // the pan on the counter has caught too
  outlined(frame, (q) => {
    tube(q, [[56, 142, 3], [30, 138, 3]], STEEL.slice(2));
    q.poly([[50, 138], [90, 138], [84, 150], [56, 150]], (x) => STEEL[x < 62 ? 2 : 3]);
    q.line(50, 138, 90, 138, STEEL[0]);
  });
  flames(frame, t, 70, 138, 30, 30, 5, 500, BIG_LAYERS);
  looped(t, LAP, 30, 9, (r) => ({ x: r.range(150, 214), y: r.range(70, 110), vx: r.range(-30, 10), vy: -r.range(20, 50), life: r.range(0.6, 1.4) }),
    (q, age) => ember(p, q.x + q.vx * age, q.y + q.vy * age, 1 - age / q.life, 2, [FIRE[1], FIRE[3], FIRE[5], FIRE[6]], age * 40));
  for (let i = 0; i < 3; i++) {
    const age = (t * 2 + i / 3) % 1;
    for (const side of [-1, 1]) p.rect(100 + shake + side * (20 + age * 14), 56 + i * 6 + age * age * 18, 2, 4, SWEAT);
  }
}

export const SCENES = { idle, working, error };

/** Every frame of one state, as RGBA. */
export function renderScene(name) {
  const frame = createFrame(W, H);
  return Array.from({ length: FPS * LAP }, (_, i) => {
    clearFrame(frame);
    SCENES[name](frame, i / FPS);
    return consoleFinish(composite(frame, new Uint8ClampedArray(W * H * 4), null));
  });
}
