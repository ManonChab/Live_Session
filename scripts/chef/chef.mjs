// The chef, facing us from behind the counter: tall white hat, white jacket, navy apron.
import { color, ramp, tube, outlined, withShadow, shadeOf, dithered, INK } from "./draw.mjs";

const SKIN = ramp("#ffe4b8", "#f8bc88", "#dc8c68", "#ac5c58", "#783c50");
const COAT = ramp("#fffcf0", "#e8ecf4", "#b8c0e0", "#8488b8", "#58588c");
const APRON = ramp("#6c88c0", "#4460a0", "#303c7c", "#222458", "#181438");
const HAIR = ramp("#a06844", "#6c3c30", "#44202c", "#281020");
const LIP = color("#a4483e"), MOUTH = color("#5a1820"), TONGUE = color("#e0606a"), BLUSH = color("#ee9a80");
const WHITE = color("#ffffff"), BUTTON = color("#33406c"), RED = color("#d9343c");

const UPPER = 25, FORE = 24;

// where the elbow goes to join shoulder and hand, bending out to the side given
function elbow([sx, sy], [hx, hy], side) {
  const dx = hx - sx, dy = hy - sy, reach = Math.min(Math.hypot(dx, dy) || 1, UPPER + FORE - 0.5);
  const ux = dx / (Math.hypot(dx, dy) || 1), uy = dy / (Math.hypot(dx, dy) || 1);
  const along = (UPPER * UPPER - FORE * FORE + reach * reach) / (2 * reach), out = Math.sqrt(Math.max(0, UPPER * UPPER - along * along));
  // of the two solutions, the one further out and lower
  const options = [1, -1].map((turn) => [sx + ux * along - uy * out * turn, sy + uy * along + ux * out * turn]);
  return options.sort((a, b) => b[0] * side + b[1] * 0.6 - (a[0] * side + a[1] * 0.6))[0];
}

function arm(frame, shoulder, hand, side, held) {
  const bend = elbow(shoulder, hand, side);
  const wrist = [bend[0] + (hand[0] - bend[0]) * 0.82, bend[1] + (hand[1] - bend[1]) * 0.82];
  outlined(frame, (p) => tube(p, [[...shoulder, 9], [...bend, 7], [...wrist, 5.5]], COAT));
  // rolled cuff
  outlined(frame, (p) => tube(p, [[wrist[0] - (wrist[0] - bend[0]) * 0.18, wrist[1] - (wrist[1] - bend[1]) * 0.18, 6.4], [...wrist, 6]], COAT.slice(1)));
  held?.(frame, hand);
  outlined(frame, (p) => {
    tube(p, [[...wrist, 3.8], [...hand, 5]], SKIN);
    for (const dy of [-1, 2]) p.line(hand[0] - 2 * side, hand[1] + dy, hand[0] + 2 * side, hand[1] + dy + 1, SKIN[2]);
  });
}

function torso(p, x, y) {
  p.poly([[x - 27, y + 4], [x - 15, y - 5], [x + 15, y - 5], [x + 27, y + 4], [x + 24, y + 62], [x - 24, y + 62]], (px, py) => {
    const fold = Math.sin(px * 0.45 + py * 0.13) > 0.86 && py > y + 12 ? 0.9 : 0;
    return shadeOf(COAT, Math.max(0, (px - x + 14) / 15) + fold + (py < y + 2 ? 0.6 : 0), px, py);
  });
  // the double-breasted front
  p.line(x + 9, y + 2, x + 7, y + 22, COAT[3]);
  for (const dy of [6, 13, 20]) {
    for (const dx of [-8, 5]) {
      p.rect(x + dx, y + dy, 2, 2, BUTTON);
      p.px(x + dx, y + dy, COAT[2]);
      p.rect(x + dx, y + dy + 2, 2, 1, COAT[2]);
    }
  }
  p.poly([[x - 13, y - 6], [x, y + 7], [x - 3, y - 6]], COAT[2]);
  p.poly([[x + 13, y - 6], [x, y + 7], [x + 3, y - 6]], COAT[3]);
  p.tri(x - 4, y + 1, x + 4, y + 1, x, y + 8, RED);
  p.tri(x - 3, y + 7, x, y + 6, x - 3, y + 13, RED);
  // apron and its straps
  p.poly([[x - 21, y + 25], [x + 21, y + 25], [x + 25, y + 62], [x - 25, y + 62]], (px, py) => {
    const fold = Math.sin((px - x) * 0.42 + Math.sin(py * 0.1)) * 0.65;
    return shadeOf(APRON, 1 + (px - x) / 24 + fold + (py < y + 31 ? 0.5 : 0), px, py);
  });
  p.rect(x - 22, y + 24, 44, 4, APRON[0]);
  p.line(x - 20, y + 25, x - 12, y - 2, APRON[2]);
  p.line(x + 20, y + 25, x + 12, y - 2, APRON[3]);
  p.rect(x - 11, y + 34, 22, 1, APRON[3]);
}

function eyes(p, x, y, mood) {
  for (const side of [-1, 1]) {
    const ex = x + side * 7;
    if (mood === "closed") {
      p.line(ex - 3, y, ex, y - 2, INK);
      p.line(ex, y - 2, ex + 3, y, INK);
    } else if (mood === "wide") {
      p.ellipse(ex, y, 4, 4.5, INK);
      p.ellipse(ex, y, 3, 3.5, WHITE);
      p.rect(ex - 1, y - 1, 2, 2, INK);
    } else {
      p.rect(ex - 2, y - 2, 4, 4, WHITE);
      p.rect(ex - 1, y - 2, 3, 4, INK);
      p.px(ex - 1, y - 2, WHITE);
    }
  }
  const tilt = mood === "focus" ? 2 : mood === "wide" ? -2 : 0, lift = mood === "wide" ? 8 : 5;
  for (const side of [-1, 1]) {
    const ex = x + side * 7;
    p.line(ex - side * 3, y - lift + tilt, ex + side * 3, y - lift - tilt * 0.3, HAIR[1]);
    p.line(ex - side * 3, y - lift + tilt - 1, ex + side * 3, y - lift - tilt * 0.3 - 1, HAIR[2]);
  }
}

function mouth(p, x, y, shape) {
  if (shape === "scream") {
    p.ellipse(x, y + 1, 5, 6, INK);
    p.ellipse(x, y + 1, 4, 5, MOUTH);
    p.rect(x - 3, y - 3, 6, 2, WHITE);
    p.ellipse(x, y + 4, 2.5, 1.5, TONGUE);
  } else if (shape === "taste") {
    p.ellipse(x, y, 3, 2.5, MOUTH);
    p.ellipse(x + 1, y + 1, 2, 1.2, TONGUE);
  } else if (shape === "flat") {
    p.line(x - 4, y, x + 4, y - 1, LIP);
  } else {
    p.line(x - 5, y - 1, x - 2, y + 1, LIP);
    p.line(x - 2, y + 1, x + 2, y + 1, LIP);
    p.line(x + 2, y + 1, x + 5, y - 1, LIP);
  }
}

function head(frame, x, y, { eyes: eyeMood, mouth: mouthShape }) {
  outlined(frame, (p) => tube(p, [[x, y + 12, 7], [x, y + 20, 7]], SKIN.slice(1)));
  for (const side of [-1, 1]) outlined(frame, (p) => tube(p, [[x + side * 16, y + 1, 3.5], [x + side * 16, y + 4, 3]], SKIN));
  outlined(frame, (p) => {
    // the crown of the head, hidden by the hat until it jumps off
    tube(p, [[x - 6, y - 12, 9], [x + 6, y - 12, 9]], HAIR);
    p.poly([[x - 15, y - 12], [x + 15, y - 12], [x + 16, y + 4], [x + 10, y + 14], [x, y + 18], [x - 10, y + 14], [x - 16, y + 4]], (px, py) => {
      const side = (px - x + 6) / 11, jaw = py > y + 11 ? (py - y - 11) / 3 : 0, brim = py < y - 7 ? 1.1 : 0;
      return shadeOf(SKIN, Math.max(0, Math.min(2.2, side)) * 0.9 + jaw + brim, px, py);
    });
    // short hair showing under the hat, with sideburns
    p.rect(x - 15, y - 13, 30, 3, HAIR[1]);
    p.poly([[x - 16, y - 13], [x - 11, y - 11], [x - 13, y + 1], [x - 16, y - 1]], HAIR[1]);
    p.poly([[x + 16, y - 13], [x + 11, y - 11], [x + 13, y + 1], [x + 16, y - 1]], HAIR[2]);
    eyes(p, x, y - 1, eyeMood);
    p.line(x + 1, y + 1, x + 2, y + 6, SKIN[2]);
    p.line(x - 2, y + 7, x + 2, y + 7, SKIN[3]);
    for (const side of [-1, 1])
      for (let dy = 0; dy < 4; dy++)
        for (let dx = -3; dx <= 3; dx++) if (dithered(x + dx, y + dy, 0.55 - Math.abs(dx) * 0.1)) p.px(x + side * 10 + dx, y + 4 + dy, BLUSH);
    p.px(x - 1, y + 3, SKIN[0]);
    p.px(x - 1, y + 4, SKIN[0]);
    p.line(x - 3, y + 14, x + 3, y + 14, SKIN[2]);
    mouth(p, x, y + 11, mouthShape);
  });
}

function hat(frame, x, y) {
  outlined(frame, (p) => {
    tube(p, [[x - 11, y - 28, 10], [x - 11, y - 25, 10]], COAT);
    tube(p, [[x + 11, y - 28, 10], [x + 11, y - 25, 10]], COAT.slice(1));
    tube(p, [[x, y - 34, 12], [x, y - 26, 12]], COAT);
    p.rect(x - 15, y - 25, 30, 11, COAT[1]);
    for (const dx of [-8, -1, 6]) p.line(x + dx, y - 28, x + dx, y - 20, COAT[2]);
    p.rect(x - 16, y - 18, 32, 7, COAT[0]);
    p.rect(x + 6, y - 18, 10, 7, COAT[1]);
    p.rect(x - 16, y - 12, 32, 1, COAT[3]);
  });
}

/** The right arm on its own, for reaching in front of the counter. */
export function drawReachingArm(frame, { x, y }, hand, held) {
  withShadow(frame, 4, 3, (layer) => arm(layer, [x + 22, y + 29], hand, 1, held));
}

/**
 * pose: { x, y (centre of the face), eyes, mouth, left: [x, y], right: [x, y] (hands, as we see them),
 * hatLift, leftHeld, rightHeld (draw what a hand holds, under its fingers) }.
 */
export function drawChef(frame, pose) {
  withShadow(frame, 8, 4, (layer) => figure(layer, pose));
}

function figure(frame, pose) {
  const { x, y, left, right, hatLift = 0, leftHeld, rightHeld } = pose;
  outlined(frame, (p) => torso(p, x, y + 24));
  head(frame, x, y, pose);
  hat(frame, x, y - hatLift);
  arm(frame, [x - 22, y + 29], left, -1, leftHeld);
  // no right hand given: that arm is drawn later, over the counter
  if (right) arm(frame, [x + 22, y + 29], right, 1, rightHeld);
}
