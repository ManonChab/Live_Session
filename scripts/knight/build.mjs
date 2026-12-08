// Renders the knight theme's art into art/knight-theme/: one sprite sheet per companion state, and a portrait.
// Run with: node scripts/knight/build.mjs
import { writeFileSync, mkdirSync } from "node:fs";
import { createFrame, clearFrame, createFx, composite, painterFor, posed, posedParts, poseAt, Rng } from "./vendor/pixelfx/src/core/index.js";
import * as campfire from "./vendor/pixelfx/src/fx/fire/campfire.js";
import * as breath from "./vendor/pixelfx/src/fx/fire/fire-breath.js";
import * as combo from "./vendor/pixelfx/src/fx/moves/sword-combo.js";
import { encodePNG } from "./vendor/pixelfx/tools/lib/png.mjs";
import { W, H, FLOOR, color, ramp, outlined } from "./draw.mjs";
import { drawDragon } from "./dragon.mjs";
import { forest } from "./forest.mjs";

const FPS = 15;
const OUT = new URL("../../art/knight-theme/", import.meta.url);
// public/scene-themes.js reads the sheets with these same numbers
const SHEET_COLUMNS = 5, PORTRAIT = 64;

// the knight's pixels for a pose, feet at (x, floor); mirrored to face left
function drawKnight(frame, pose, x, { mirror = false, lift = 0 } = {}) {
  const body = posed(pose), p = painterFor(frame);
  for (let i = 0; i < body.n; i++) p.px(x + (mirror ? -body.xs[i] - 1 : body.xs[i]), FLOOR - lift + body.ys[i], body.color[i]);
}

// ---- idle
const BARK = ramp("#9a6a40", "#77492c", "#55321f", "#331d15"), RINGS = ramp("#e0b27a", "#b9884f", "#7a5230");
const MOSS = ramp("#8cbc58", "#4f8a40"), CAP = color("#d0423c"), STEM = color("#e8dcc0");

function drawLog(frame, left, right) {
  outlined(frame, (p) => {
    const rng = new Rng(4), top = FLOOR - 11;
    p.shade(left, top, right, FLOOR + 1, (x, y) => {
      const row = Math.floor(y - top), groove = (Math.floor((x + row * 5) / 7) + row) % 3 === 0;
      const tone = row < 2 ? 0 : row < 6 ? 1 : row < 9 ? 2 : 3;
      return BARK[Math.min(3, tone + (groove && row % 2 ? 1 : 0))];
    });
    p.tri(left + 11, top, left + 13, top - 4, left + 16, top, BARK[1]);
    p.ellipse(left + 13, top - 3, 2, 1, RINGS[1]);
    p.ellipse(left, FLOOR - 5, 3.5, 6, (d) => RINGS[d > 0.8 ? 2 : d > 0.55 ? 0 : d > 0.3 ? 1 : d > 0.12 ? 0 : 2]);
    for (let x = left + 3; x < left + 20; x++) {
      p.px(x, top, MOSS[x % 3 === 0 ? 1 : 0]);
      if (rng.next() < 0.6) p.px(x, top + 1, MOSS[1]);
      if (rng.next() < 0.2) p.px(x, top + 2, MOSS[1]);
    }
  });
  outlined(frame, (p) => {
    for (const [x, tall] of [[left - 10, 5], [left - 6, 3]]) {
      p.rect(x, FLOOR - tall, 2, tall, STEM);
      p.ellipse(x + 1, FLOOR - tall, 3, 2, CAP);
      p.px(x, FLOOR - tall - 1, STEM);
    }
  });
}

// the very sword the knight fights with, point down in the ground
const SWORD = posedParts({ weapon: "sword", two: true, sa: Math.PI / 2, y: -10 }).find((part) => part.name === "weapon");
function drawPlantedSword(frame, x) {
  const p = painterFor(frame), tip = Math.max(...SWORD.ys), middle = Math.round(SWORD.cx);
  for (let i = 0; i < SWORD.n; i++) {
    const y = FLOOR + 5 + SWORD.ys[i] - tip;
    if (y <= FLOOR + 1) p.px(x + SWORD.xs[i] - middle, y, SWORD.color[i]);
  }
}

const SITTING = { crouch: 11, lean: 2, fx: 9, fy: -16, bx: 12, by: -16, ffx: 12, fbx: 15 };
function idle() {
  const fire = createFx(campfire, { x: 176, y: FLOOR, height: 20 }), lap = 3;
  return {
    lap,
    update: (dt) => fire.update(dt),
    draw(frame, t) {
      const inhale = Math.sin((t / lap) * Math.PI * 4) > 0;
      drawPlantedSword(frame, 68);
      drawLog(frame, 92, 128);
      drawKnight(frame, { ...SITTING, crouch: inhale ? 11 : 12, hy: inhale ? 0 : 1 }, 124);
      fire.draw(frame);
    },
  };
}

// ---- working: the three-stroke combo, then a hop back to start again
const KNIGHT_X = 64, START = combo.act.poses[0][0], BACK_AT = 2.0, HOP = 0.4;
// both hands on the hilt in every pose, so no arm is left hanging behind the swing
const gripped = (pose) => ({ ...pose, weapon: "sword", two: true, offWeapon: undefined });
const GUARD = combo.act.poses[0][1];
const lastStrike = combo.act.poses.filter(([time]) => time < BACK_AT).at(-1)[1];
const COMBO_POSES = [
  ...combo.act.poses.filter(([time]) => time < BACK_AT),
  [BACK_AT, lastStrike],
  [BACK_AT + HOP / 2, { ...GUARD, x: (lastStrike.x + GUARD.x) / 2, y: -9, crouch: 5 }],
  [BACK_AT + HOP, GUARD],
].map(([time, pose, how]) => [time, gripped(pose), how]);
const HITS = combo.act.hits.map((hit) => hit.t);
const GUARD_POSE = gripped(GUARD);

function working() {
  let strikes;
  const lap = 3;
  return {
    lap,
    update(dt, t) {
      const time = START + t;
      if (time >= 0 && time - dt < 0) strikes = createFx(combo, { x: KNIGHT_X, y: FLOOR });
      strikes?.update(dt);
    },
    draw(frame, t) {
      const time = START + t;
      const since = Math.min(...HITS.map((hit) => time - hit).filter((d) => d >= 0), Infinity);
      const recoil = since < 0.3 ? Math.sin((since / 0.3) * Math.PI) : 0;
      // once the combo is over the dragon snaps back at the knight
      const snap = time > 1.9 && time < 2.4 ? Math.sin(((time - 1.9) / 0.5) * Math.PI) : 0;
      drawDragon(frame, { x: 178, t, headX: recoil * 8 - snap * 12, headY: -recoil * 5 + snap * 8, jaw: 0.3 + recoil * 0.8 + snap });
      const pose = poseAt(COMBO_POSES, time);
      drawKnight(frame, pose, KNIGHT_X + Math.round(pose.x ?? 0), { lift: -Math.round(pose.y ?? 0) });
      if (strikes && time < BACK_AT) strikes.draw(frame);
    },
  };
}

// ---- error: running for it, drawn facing right and mirrored
const STRIDE = 9; // frames per two steps
function running(t) {
  const phase = ((Math.round(t * FPS) % STRIDE) / STRIDE) * Math.PI * 2, s = Math.sin(phase), c = Math.cos(phase);
  return {
    lift: Math.round(Math.abs(s) * 2),
    // a foot is off the ground while it swings forwards, and planted while it pushes back
    pose: {
      lean: 6, crouch: 2, hy: -1, toeB: true,
      ffx: c * 10, ffy: -4 - Math.max(0, -s) * 8, fbx: -c * 10, fby: -4 - Math.max(0, s) * 8,
      // empty-handed, arms flailing overhead
      fx: -6 + c * 4, fy: -37 + s * 4, bx: 11 - c * 4, by: -35 - s * 4,
    },
  };
}
const DUST = color("#8a7f8e"), SWEAT = color("#9fe0ff");
function error() {
  let fire;
  const lap = 3;
  return {
    lap,
    scrolls: true,
    update(dt) { fire?.update(dt); },
    draw(frame, t) {
      const gait = (Math.round(t * FPS) % STRIDE) / STRIDE;
      const [mx, my] = drawDragon(frame, { x: 188, t, headX: -3, headY: 8, jaw: 1.4, gait });
      fire ??= createFx(breath, { x: mx, y: my, flip: true, angle: -0.1 });
      // the stream stays on the mouth as the dragon bounces
      Object.assign(fire.options, { x: mx, y: my });
      const { pose, lift } = running(t), x = 32 + Math.round(Math.sin((t / lap) * Math.PI * 4) * 3);
      fire.draw(frame);
      drawKnight(frame, pose, x, { mirror: true, lift });
      const p = painterFor(frame);
      for (let i = 0; i < 3; i++) {
        const age = (t * 2 + i / 3) % 1;
        p.rect(x + 7 + age * 12, FLOOR - 42 + age * 10 - i * 3, 2, 3, SWEAT);
        p.disc(x + 10 + age * 18, FLOOR - 1 - age * 5 - i, 1 + age * 3, DUST, 0.75 * (1 - age));
      }
    },
  };
}

// ---- rendering
function render(scene) {
  const live = scene(), frame = createFrame(W, H), dt = 1 / FPS, count = Math.round(live.lap * FPS);
  const step = (i) => live.update(dt, i * dt);
  // looping scenes run one lap unseen, so the fire is already burning on the first frame
  if (scene !== working) for (let i = 0; i < count; i++) (live.draw(frame, i * dt), step(i));
  return Array.from({ length: count }, (_, i) => {
    clearFrame(frame);
    live.draw(frame, i * dt);
    const picture = composite(frame, new Uint8ClampedArray(W * H * 4), forest(i * dt, live.lap, live.scrolls));
    step(i + 1);
    return picture;
  });
}

// all frames of one state in a single image, read left to right, top to bottom
function spriteSheet(frames) {
  const rows = Math.ceil(frames.length / SHEET_COLUMNS), sheetWidth = W * SHEET_COLUMNS;
  const sheet = new Uint8ClampedArray(sheetWidth * H * rows * 4);
  frames.forEach((frame, i) => {
    const left = (i % SHEET_COLUMNS) * W, top = Math.floor(i / SHEET_COLUMNS) * H;
    for (let y = 0; y < H; y++) sheet.set(frame.subarray(y * W * 4, (y + 1) * W * 4), ((top + y) * sheetWidth + left) * 4);
  });
  return encodePNG(sheetWidth, H * rows, sheet);
}

// the picker card: the knight on guard, cropped square from the forest
function portrait() {
  const frame = createFrame(W, H), x = 124, left = x - 28, top = FLOOR - 52;
  drawKnight(frame, GUARD_POSE, x);
  const picture = composite(frame, new Uint8ClampedArray(W * H * 4), forest(0, 1, false));
  const square = new Uint8ClampedArray(PORTRAIT * PORTRAIT * 4);
  for (let y = 0; y < PORTRAIT; y++) {
    const start = ((top + y) * W + left) * 4;
    square.set(picture.subarray(start, start + PORTRAIT * 4), y * PORTRAIT * 4);
  }
  return encodePNG(PORTRAIT, PORTRAIT, square);
}

mkdirSync(OUT, { recursive: true });
for (const scene of [idle, working, error]) {
  const frames = render(scene);
  writeFileSync(new URL(`${scene.name}.png`, OUT), spriteSheet(frames));
  console.log(scene.name, frames.length, "frames");
}
writeFileSync(new URL("portrait.png", OUT), portrait());
