// The knight's picker portrait: head and shoulders, turned to the right, on transparency.
import { createFrame, painterFor, composite } from "./vendor/pixelfx/src/core/index.js";
import { encodePNG } from "./vendor/pixelfx/tools/lib/png.mjs";
import { INK, color, ramp, tube } from "./draw.mjs";

const SIZE = 96;
const STEEL = ramp("#f4f8ff", "#bcc7da", "#8390ab", "#566079", "#39415a");
const RED = ramp("#ff7a68", "#d92b34", "#a81c2c", "#721024");
const GOLD = ramp("#ffe9a0", "#e8b83c", "#a87424");
const DARK = color("#171a28"), EYE = color("#9fe0ff");

// draw on a spare layer, ring it with ink, and lay it over the picture
function part(frame, drawShape) {
  const layer = createFrame(SIZE, SIZE);
  drawShape(painterFor(layer));
  const C = layer.color;
  const filled = (x, y) => x >= 0 && y >= 0 && x < SIZE && y < SIZE && C[y * SIZE + x];
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      const i = y * SIZE + x;
      if (C[i]) frame.color[i] = C[i];
      else if (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1)) frame.color[i] = INK;
    }
}

// feathers: streaks running along the sweep of the plume
const strands = (x, y) => {
  const lane = Math.floor((y + x * 0.55 + Math.sin(x / 5) * 2) / 3);
  return lane % 3 === 0 ? 1 : lane % 5 === 0 ? -1 : 0;
};

function plume(p) {
  tube(p, [[48, 20, 4], [38, 11, 8], [25, 13, 10], [15, 24, 9], [11, 38, 6], [12, 50, 1.5]], RED, strands);
  tube(p, [[40, 17, 4], [28, 24, 6], [23, 36, 4], [24, 45, 1]], RED, strands);
}

function pauldron(p, x, y, radius, tones) {
  tube(p, [[x - 2, y, radius], [x + 2, y + 6, radius]], tones);
  for (const [drop, width] of [[3, 0.95], [10, 1]]) {
    for (let dx = -radius * width; dx <= radius * width; dx++) {
      const dy = drop + Math.round((dx * dx) / (radius * 3.2));
      p.px(x + dx, y + dy, tones[4]);
      p.px(x + dx, y + dy + 1, tones[0]);
    }
  }
  for (const dx of [-radius * 0.55, 0, radius * 0.55]) {
    p.rect(x + dx, y + 7 + (dx * dx) / (radius * 3.2), 2, 2, GOLD[1]);
    p.px(x + dx, y + 7 + (dx * dx) / (radius * 3.2), GOLD[0]);
  }
}

function torso(p) {
  p.poly([[24, 96], [28, 74], [40, 68], [66, 68], [76, 75], [80, 96]], (x) => STEEL[x < 38 ? 1 : x < 62 ? 2 : 3]);
  p.poly([[40, 76], [66, 76], [68, 96], [38, 96]], (x) => RED[x < 46 ? 1 : x < 60 ? 2 : 3]);
  p.line(40, 76, 38, 95, GOLD[1]);
  p.line(66, 76, 68, 95, GOLD[2]);
  p.line(40, 76, 66, 76, GOLD[0]);
  // a small gold sword on the tabard
  p.rect(52, 80, 3, 13, GOLD[1]);
  p.rect(52, 80, 1, 13, GOLD[0]);
  p.rect(48, 83, 11, 2, GOLD[1]);
  p.px(53, 93, GOLD[2]);
}

function gorget(p) {
  tube(p, [[47, 66, 11], [55, 70, 11]], STEEL);
  for (const y of [69, 74]) p.line(38, y - 1, 66, y + 1, STEEL[4]);
}

function skull(p) {
  tube(p, [[47, 39, 20], [48, 52, 18]], STEEL);
  // the ridge running over the crown
  for (let a = -2.5; a < -0.9; a += 0.04) p.rect(48 + Math.cos(a) * 17, 40 + Math.sin(a) * 18, 2, 2, STEEL[a < -1.7 ? 0 : 1]);
  // neck guard seam
  p.line(30, 52, 44, 62, STEEL[4]);
  p.line(30, 53, 44, 63, STEEL[1]);
}

// the pointed visor, hinged at the temple
function visor(p) {
  p.poly([[44, 35], [60, 34], [72, 39], [80, 50], [72, 60], [60, 66], [48, 62]], (x, y) => {
    const crease = 49 + (x - 48) * 0.04;
    if (y < crease) return STEEL[y < 38 ? 0 : x < 70 ? 1 : 2];
    return STEEL[y < crease + 3 ? 0 : y < 59 - (x - 48) * 0.1 ? 2 : 3];
  });
  // eye slit, with the eyes catching the light inside
  p.poly([[50, 41], [69, 42], [74, 46], [51, 46]], DARK);
  p.rect(56, 43, 3, 2, EYE);
  p.rect(68, 43, 2, 2, EYE);
  p.px(56, 43, STEEL[0]);
  p.line(49, 40, 70, 41, GOLD[1]);
  p.line(70, 41, 76, 46, GOLD[2]);
  // breathing slits
  for (let i = 0; i < 4; i++) {
    p.line(57 + i * 4, 53, 56 + i * 4, 59 - i, DARK);
    p.line(58 + i * 4, 53, 57 + i * 4, 59 - i, STEEL[1]);
  }
  p.circle(46, 44, 3.5, (d) => (d > 0.7 ? GOLD[2] : GOLD[1]));
  p.rect(45, 42, 2, 2, GOLD[0]);
}

function plumeSocket(p) {
  p.poly([[43, 22], [47, 16], [52, 17], [53, 22]], (x) => GOLD[x < 47 ? 0 : x < 50 ? 1 : 2]);
}

export function portrait() {
  const frame = createFrame(SIZE, SIZE);
  part(frame, plume);
  part(frame, (p) => pauldron(p, 73, 79, 10, STEEL.slice(1).concat(STEEL[4])));
  part(frame, torso);
  part(frame, gorget);
  part(frame, skull);
  part(frame, visor);
  part(frame, plumeSocket);
  part(frame, (p) => pauldron(p, 26, 79, 15, STEEL));
  return encodePNG(SIZE, SIZE, composite(frame, new Uint8ClampedArray(SIZE * SIZE * 4), null));
}
