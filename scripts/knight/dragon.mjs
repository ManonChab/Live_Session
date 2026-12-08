// The dragon, facing left: shaded scales, plated belly, webbed wings, spines, horns and claws.
import { FLOOR, INK, color, ramp, outlined, tube } from "./draw.mjs";

const SKIN = ramp("#9fd96a", "#5cb054", "#34844a", "#1f5a40", "#153c34");
const FAR_SKIN = ramp("#34844a", "#256646", "#1a4a39", "#123229", "#0f2822");
const BELLY = ramp("#fff0b8", "#e6c878", "#bd9450", "#87623a");
const WING = ramp("#e0686a", "#b43e4c", "#86283c", "#5c1a30");
const FAR_WING = ramp("#86283c", "#6a1f34", "#4c172a", "#361122");
const HORN = ramp("#fffbe8", "#e8d8ac", "#b09a70", "#6e5c46");
const EYE = color("#ffd23d"), EYE_HOT = color("#fff6c0"), MOUTH = color("#5a1020"), TONGUE = color("#d9485a"), GLOWING = color("#ff9a2a");

// staggered rows of little arcs: a dark lower edge and a lit crown on each scale
function scales(x, y) {
  const row = Math.floor(y / 3), u = (((Math.floor(x) + (row & 1) * 2) % 4) + 4) % 4, v = ((Math.floor(y) % 3) + 3) % 3;
  if (v === 2 && u !== 0) return 1;
  if (v === 1 && u === 0) return 1;
  return v === 0 && u === 2 ? -1 : 0;
}
const plates = (x, y) => (((Math.floor(y + x * 0.35) % 4) + 4) % 4 === 0 ? 1 : 0);

function spike(p, [x, y], [tx, ty], half) {
  p.tri(x - half, y + 1, tx, ty, x + half, y + 2, HORN[2]);
  p.line(x - half, y, tx, ty, HORN[0]);
}
function claws(p, x, y) {
  for (let i = 0; i < 3; i++) {
    p.line(x - 7 + i * 4, y, x - 9 + i * 4, y + 2, HORN[0]);
    p.px(x - 8 + i * 4, y + 2, HORN[2]);
  }
}

// a bat wing: a membrane stretched between an arm and three fingers, scalloped along the edge
function wing(p, root, flap, tones, bone) {
  const [x, y] = root, lift = flap * 11;
  const elbow = [x + 10, y - 24 - lift * 0.6];
  const tips = [[x + 40, y - 38 - lift], [x + 44, y - 18 - lift * 0.7], [x + 34, y - 3 - lift * 0.35]];
  const webs = [[x + 36, y - 25 - lift * 0.8], [x + 33, y - 11 - lift * 0.5], [x + 18, y + 1]];
  const outline = [root, elbow, tips[0], webs[0], tips[1], webs[1], tips[2], webs[2], [x + 8, y + 4]];
  p.poly(outline, (px, py) => {
    const angle = Math.atan2(py - elbow[1], px - elbow[0]);
    const fold = Math.sin(angle * 9 + 1.2), far = Math.hypot(px - elbow[0], py - elbow[1]);
    return tones[fold > 0.55 ? 0 : fold > -0.15 ? 1 : far > 22 ? 3 : 2];
  });
  tube(p, [[x, y, 3.4], [elbow[0], elbow[1], 2.4]], bone);
  for (const [tx, ty] of tips) tube(p, [[elbow[0], elbow[1], 1.8], [tx, ty, 0.7]], bone);
  spike(p, [elbow[0], elbow[1] - 2], [elbow[0] - 5, elbow[1] - 7], 2);
}

function leg(p, hip, knee, foot, tones) {
  tube(p, [[...hip, 8], [...knee, 4.6], [foot[0], foot[1] - 1, 3.4]], tones, scales);
  tube(p, [[foot[0] + 2, foot[1], 3.2], [foot[0] - 6, foot[1] + 0.5, 2.6]], tones);
  claws(p, foot[0], foot[1]);
}

function head(p, hx, hy, jaw) {
  const drop = jaw * 5;
  // far horn, then the open mouth behind both jaws
  tube(p, [[hx + 2, hy - 5, 2.4], [hx + 11, hy - 12, 1.6], [hx + 17, hy - 12, 0.6]], [HORN[2], HORN[2], HORN[3], HORN[3]]);
  p.poly([[hx + 3, hy + 1], [hx - 17, hy], [hx - 14, hy + 3 + drop], [hx + 4, hy + 5]], MOUTH);
  if (jaw > 0.8) p.ellipse(hx - 3, hy + 3, 6, 2.2, GLOWING);
  tube(p, [[hx + 3, hy + 5, 3.4], [hx - 5, hy + 4 + drop * 0.7, 2.6], [hx - 13, hy + 3 + drop, 1.7]], SKIN, scales);
  p.line(hx - 4, hy + 3 + drop * 0.6, hx - 11, hy + 2 + drop * 0.9, TONGUE);
  for (let i = 0; i < 3; i++) p.tri(hx - 13 + i * 4, hy + 2 + drop * (1 - i * 0.25), hx - 12 + i * 4, hy - 1 + drop * (1 - i * 0.25), hx - 11 + i * 4, hy + 2 + drop * (1 - i * 0.25), HORN[0]);
  // skull and snout
  tube(p, [[hx + 4, hy - 1, 7], [hx - 5, hy - 2, 4.6], [hx - 15, hy - 1, 3.2]], SKIN, scales);
  for (let i = 0; i < 4; i++) p.tri(hx - 15 + i * 4, hy + 1, hx - 14 + i * 4, hy + 4, hx - 13 + i * 4, hy + 1, HORN[0]);
  // brow ridge, eye, nostril
  tube(p, [[hx - 6, hy - 6, 1.8], [hx + 1, hy - 7, 2.2], [hx + 6, hy - 6, 1.4]], SKIN);
  p.rect(hx - 4, hy - 4, 4, 3, EYE);
  p.rect(hx - 4, hy - 4, 1, 1, EYE_HOT);
  p.rect(hx - 2, hy - 4, 1, 3, INK);
  p.line(hx - 6, hy - 5, hx + 1, hy - 5, INK);
  p.rect(hx - 15, hy - 3, 2, 1, INK);
  // near horn with its growth rings, and a frill at the jaw hinge
  tube(p, [[hx + 5, hy - 5, 2.8], [hx + 13, hy - 10, 1.8], [hx + 20, hy - 8, 0.6]], HORN, (x) => (Math.floor(x) % 3 === 0 ? 1 : 0));
  for (const [tx, ty] of [[hx + 17, hy - 1], [hx + 16, hy + 5], [hx + 12, hy + 10]]) spike(p, [hx + 7, hy + 2], [tx, ty], 2);
}

// How far one foot is from its resting spot at a point of the gallop. The dragon faces left, so a foot is
// lifted while it travels left (forwards) and planted while it pushes back to the right.
function step(gait, offset) {
  if (gait === null) return { dx: 0, up: 0 };
  const phase = gait * Math.PI * 2 + offset;
  return { dx: Math.cos(phase) * 8, up: Math.max(0, Math.sin(phase)) * 7 };
}

// a leg hung from its hip, with the knee and foot following the stride
function stridingLeg(p, hip, knee, foot, { dx, up }, tones) {
  leg(p, hip, [knee[0] + dx * 0.5, knee[1] - up * 0.5], [foot[0] + dx, foot[1] - up], tones);
}

/**
 * (x, FLOOR) is under the belly. gait: null to stand, or how far through a running stride (0 to 1).
 * Returns where the mouth is, for the fire.
 */
export function drawDragon(frame, { x, t, headX = 0, headY = 0, jaw = 0.4, gait = null }) {
  const bounce = gait === null ? 0 : Math.round(Math.abs(Math.sin(gait * Math.PI * 2)) * -3);
  const bob = gait === null ? Math.round(Math.sin((t * Math.PI * 2) / 1.5) * 1.5) : bounce;
  const flap = Math.sin((t * Math.PI * 2) / (gait === null ? 1.5 : 0.6));
  const sway = Math.sin((t * Math.PI * 2) / (gait === null ? 1.5 : 0.6)) * 3;
  const y = FLOOR - 22 + bob, hx = x - 32 + headX, hy = y - 29 + headY;
  // diagonal pairs move together
  const lead = step(gait, 0), trail = step(gait, Math.PI);

  outlined(frame, (p) => wing(p, [x + 6, y - 13], flap, FAR_WING, FAR_SKIN));
  outlined(frame, (p) => stridingLeg(p, [x + 11, y + 2], [x + 4, y + 13], [x + 8, FLOOR - 3], lead, FAR_SKIN));
  outlined(frame, (p) => stridingLeg(p, [x - 11, y + 2], [x - 4, y + 11], [x - 8, FLOOR - 3], trail, FAR_SKIN));
  outlined(frame, (p) => {
    for (const [sx, sy] of [[x + 20, y + 2], [x + 27, y + 7], [x + 34, y + 10], [x + 40, y + 9 + sway * 0.5]]) spike(p, [sx, sy - 2], [sx + 5, sy - 9], 2);
    tube(p, [[x + 12, y + 1, 9], [x + 26, y + 12, 6], [x + 38, y + 15, 3.8], [x + 48, y + 9 + sway, 2.2]], SKIN, scales);
    p.tri(x + 45, y + 5 + sway, x + 59, y + 3 + sway, x + 50, y + 14 + sway, WING[1]);
    p.line(x + 47, y + 9 + sway, x + 58, y + 4 + sway, WING[0]);
  });
  outlined(frame, (p) => {
    for (let i = 0; i < 5; i++) {
      const sx = x - 8 + i * 6.5, sy = y - 12 + i * i * 0.6;
      spike(p, [sx, sy], [sx + 5, sy - 8 + i * 0.5], 3);
    }
    const neck = [[x - 11, y - 4], [x - 21, y - 17 + headY * 0.3], [hx + 7, hy + 2]];
    for (let i = 0; i < 4; i++) {
      const u = i / 4, [a, b] = u < 0.5 ? [neck[0], neck[1]] : [neck[1], neck[2]], v = (u % 0.5) * 2;
      const sx = a[0] + (b[0] - a[0]) * v + 5, sy = a[1] + (b[1] - a[1]) * v - 3;
      spike(p, [sx, sy], [sx + 7, sy - 4], 2);
    }
    tube(p, [[x + 7, y + 1, 13], [x - 4, y - 1, 14], [x - 12, y - 5, 10]], SKIN, scales);
    tube(p, [[...neck[0], 8.5], [...neck[1], 6], [...neck[2], 5]], SKIN, scales);
    tube(p, [[hx + 3, hy + 7, 2.2], [neck[1][0] - 4, neck[1][1] + 2, 3], [x - 15, y + 1, 4.5], [x - 8, y + 8, 5], [x + 3, y + 12, 3]], BELLY, plates);
  });
  outlined(frame, (p) => stridingLeg(p, [x + 7, y + 5], [x - 1, y + 15], [x + 3, FLOOR - 2], trail, SKIN));
  outlined(frame, (p) => stridingLeg(p, [x - 15, y + 5], [x - 21, y + 12], [x - 18, FLOOR - 2], lead, SKIN));
  outlined(frame, (p) => head(p, hx, hy, jaw));
  outlined(frame, (p) => wing(p, [x - 1, y - 9], flap, WING, SKIN));
  return [hx - 15, hy + 2 + jaw * 2];
}
