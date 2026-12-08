// The kitchen: the wall and cabinets behind the chef, and the counter in front.
import { Rng, painterFor } from "../knight/vendor/pixelfx/src/core/index.js";
import { W, H, COUNTER, color, ramp, tube, outlined, withShadow, shadeOf, dithered } from "./draw.mjs";

// ramps run lit to dark, drifting from warm highlights to cool shadows
const WALL = ramp("#ffe2a0", "#f4c47c", "#dc9c64", "#b87458", "#8a5254"), GROUT = ramp("#d8a070", "#a86c58", "#7c4a50");
const WOOD = ramp("#dc8c50", "#b4603c", "#8a4034", "#642a34", "#401a30");
const GLASS = ramp("#c8e8f0", "#80a8c4", "#506c94", "#344468", "#242c4c");
const STEEL = ramp("#fcfcf4", "#c4d0dc", "#8494ac", "#58627c", "#383c58");
const COPPER = ramp("#ffd8a0", "#f09c64", "#c46448", "#8c3c3c", "#5c2434");
const TOP = ramp("#ffdc90", "#eeb064", "#cc8448", "#9c5a3c", "#6c3834");
const CREAM = color("#fcf0d0"), BRASS = ramp("#fff0a0", "#e8b440", "#a86c28");
const LEAF = ramp("#d0ec70", "#84c44c", "#48944c", "#2c6450", "#1c3c48");
const CLAY = ramp("#fcb070", "#dc7c4c", "#ac5040", "#783038");
const TOMATO = ramp("#ffb088", "#f0583c", "#c42c3c", "#8c1c40", "#581438"), PEPPER = ramp("#fff8a8", "#fcd030", "#e09020", "#a8581c", "#703020");
const ONION = ramp("#fcdcec", "#d88cb8", "#a85894", "#743470", "#481c50"), GARLIC = ramp("#fffcec", "#ecdcc4", "#c0a4a0", "#8c6c80");
const CONTENTS = [color("#e86040"), color("#f4c038"), color("#7cb04c"), color("#d8a868"), color("#a85888")];

// glazed tiles: each bevelled, a little different, lit from under the hood
function wall(p) {
  p.shade(0, 0, W, COUNTER, (x, y) => {
    const row = Math.floor(y / 12), shifted = x + (row % 2 ? 9 : 0), column = Math.floor(shifted / 18);
    const u = Math.floor(shifted) % 18, v = Math.floor(y) % 12;
    const light = Math.hypot((x - 110) / 105, (y - 62) / 88) * 2.4;
    if (u === 0 || v === 0) return shadeOf(GROUT, light - 0.4, x, y);
    const variation = (((column * 7 + row * 13) % 5) - 2) * 0.14;
    const bevel = v === 1 || u === 1 ? -0.8 : v === 11 || u === 17 ? 0.7 : 0;
    if (v === 2 && (u === 3 || u === 4)) return WALL[0];
    return shadeOf(WALL, light + variation + bevel, x, y);
  });
}

// a round-shouldered storage jar with a cork lid
function jar(p, x, floor, tall, fill) {
  const top = floor - tall;
  p.rect(x + 1, top, 4, 1, GLASS[1]);
  p.rect(x, top + 1, 6, tall - 1, GLASS[1]);
  p.rect(x, top + 3, 6, tall - 4, fill);
  p.rect(x + 1, top + 2, 1, tall - 4, CREAM);
  p.rect(x + 5, top + 2, 1, tall - 2, GLASS[3]);
  p.rect(x + 1, top - 2, 4, 2, BRASS[2]);
  p.rect(x + 1, top - 2, 4, 1, BRASS[1]);
}

function cabinetDoor(p, left) {
  p.rect(left, 6, 23, 54, WOOD[1]);
  p.rect(left, 6, 23, 1, WOOD[0]);
  p.rect(left, 6, 1, 54, WOOD[0]);
  p.rect(left + 22, 6, 1, 54, WOOD[3]);
  p.rect(left, 59, 23, 1, WOOD[3]);
  p.rect(left + 3, 9, 17, 48, WOOD[4]);
  p.shade(left + 4, 10, left + 19, 56, (x, y) => shadeOf(GLASS.slice(2), (y - 10) / 28 + (x - left - 4) / 20, x, y));
  for (const [shelf, offset] of [[31, 0], [52, 2]]) {
    for (let i = 0; i < 2; i++) jar(p, left + 5 + i * 8, shelf, 7 + ((left + shelf + i * 7) % 7), CONTENTS[(i * 2 + offset + (left % 5)) % 5]);
    p.rect(left + 4, shelf, 15, 2, WOOD[1]);
    p.rect(left + 4, shelf, 15, 1, WOOD[0]);
  }
  // the pane's reflection
  p.shade(left + 4, 10, left + 19, 56, (x, y) => {
    const band = x - left + (y - 10) * 0.55;
    return (band > 13 && band < 16) || (band > 19 && band < 20.5) ? (dithered(x, y, 0.5) ? GLASS[0] : 0) : 0;
  });
  p.rect(left + 20, 33, 2, 6, BRASS[1]);
  p.px(left + 20, 33, BRASS[0]);
}

function cabinet(p, x) {
  p.shade(x, 0, x + 53, 67, (px, py) => shadeOf(WOOD.slice(1), (px - x) / 40 + (((Math.floor(px) % 9 === 0 ? 1 : 0) + (py > 62 ? 2 : 0)) * 0.8), px, py));
  p.rect(x, 61, 53, 2, WOOD[0]);
  for (const left of [x + 3, x + 28]) cabinetDoor(p, left);
}

// hammered copper
function hood(p) {
  const sheen = (x, y) => shadeOf(COPPER, 0.6 + Math.abs(x - 96) / 17 + (((Math.floor(x) * 5 + Math.floor(y) * 11) % 23 === 0) ? -1 : 0), x, y);
  p.poly([[84, 0], [136, 0], [152, 26], [68, 26]], sheen);
  p.rect(66, 26, 88, 8, COPPER[3]);
  p.shade(66, 26, 154, 32, (x, y) => shadeOf(COPPER, 0.4 + Math.abs(x - 96) / 20 + (y - 26) / 5, x, y));
  for (let x = 72; x < 152; x += 11) {
    p.rect(x, 29, 2, 2, BRASS[1]);
    p.px(x, 29, BRASS[0]);
  }
}

function stove(p) {
  p.shade(140, 112, 221, COUNTER, (x, y) => shadeOf(STEEL.slice(1), 1.4 + (y - 112) / 22 + (Math.floor(y) % 3 === 0 ? 0.35 : 0) - Math.max(0, 1 - Math.abs(x - 168) / 14), x, y));
  p.rect(140, 112, 81, 3, STEEL[1]);
  p.rect(140, 112, 81, 1, STEEL[0]);
  p.rect(140, 118, 81, 1, STEEL[4]);
  for (let x = 148; x < 214; x += 14) {
    tube(p, [[x + 2, 126, 4], [x + 2, 127, 4]], STEEL);
    p.line(x + 2, 123, x + 2, 126, color("#e84838"));
  }
  for (const x of [162, 200]) {
    p.ellipse(x, 111, 14, 3, STEEL[4]);
    p.ellipse(x, 110.5, 9, 1.5, STEEL[3]);
    for (const dx of [-9, 0, 9]) p.rect(x + dx - 1, 108, 2, 3, STEEL[4]);
  }
}

function leaf(p, x, y, tones, tilt) {
  p.ellipse(x, y, 3.5, 2.2, tones);
  p.line(x - 2, y + tilt, x + 2, y - tilt, LEAF[3]);
}

function plant(p, x, y) {
  const rng = new Rng(x);
  for (let i = 0; i < 30; i++) {
    const lx = x + rng.range(-12, 11), ly = y - rng.range(0, 19), depth = (lx - x + 12) / 11 + (ly - y + 19) / 14;
    leaf(p, lx, ly, shadeOf(LEAF, depth, lx, ly), rng.int(-1, 1));
  }
  p.poly([[x - 9, y], [x + 9, y], [x + 6, y + 14], [x - 6, y + 14]], (px, py) => shadeOf(CLAY, (px - x + 9) / 6, px, py));
  p.rect(x - 10, y - 1, 20, 3, CLAY[1]);
  p.rect(x - 10, y - 1, 20, 1, CLAY[0]);
  p.line(x - 6, y + 7, x + 5, y + 7, CLAY[0]);
}

// a rail of hanging tools, and a braid of garlic
function rail(p) {
  p.rect(5, 73, 46, 2, STEEL[1]);
  p.rect(5, 73, 46, 1, STEEL[0]);
  for (const x of [5, 50]) p.rect(x - 1, 72, 3, 4, BRASS[1]);
  tube(p, [[13, 76, 1.3], [13, 90, 1.3]], STEEL);
  tube(p, [[13, 92, 4.5], [13, 95, 4.5]], STEEL);
  tube(p, [[25, 76, 1.4], [25, 93, 1.4]], WOOD);
  p.shade(21, 92, 30, 102, (x, y) => (Math.floor(x) % 3 === 2 && y > 95 ? STEEL[4] : shadeOf(STEEL, (x - 21) / 3, x, y)));
  tube(p, [[39, 76, 1.5], [39, 86, 1.5]], STEEL.slice(2));
  p.circle(39, 94, 9, STEEL[2]);
  p.circle(39, 94, 7, STEEL[4]);
  p.arc(39, 94, 6, 2, Math.PI, Math.PI * 1.5, STEEL[2]);
}

function garlic(p) {
  p.line(60, 40, 60, 74, BRASS[2]);
  for (const [x, y] of [[57, 48], [63, 56], [57, 64], [61, 72]]) {
    tube(p, [[x, y, 4], [x, y + 1, 4]], GARLIC);
    p.line(x, y - 6, x, y - 3, GARLIC[2]);
  }
}

export function drawBackWall(frame) {
  outlined(frame, wall);
  withShadow(frame, 4, 5, (layer) => {
    outlined(layer, (p) => {
      cabinet(p, 0);
      cabinet(p, 167);
      hood(p);
    });
    outlined(layer, rail);
    outlined(layer, garlic);
  });
  // the lamp under the hood
  outlined(frame, (p) => p.rect(96, 33, 28, 3, CREAM));
  painterFor(frame).glow(110, 38, 46, color("#ffe8a0"), 0.28);
  withShadow(frame, 4, 3, (layer) => outlined(layer, stove));
}

export function drawPlant(frame) {
  withShadow(frame, 5, 2, (layer) => outlined(layer, (p) => plant(p, 208, 98)));
}

function vegetable(p, x, y, r, tones) {
  tube(p, [[x - 1, y, r], [x + 1, y, r]], tones);
  p.rect(x - r * 0.45, y - r * 0.55, 2, 2, CREAM);
  p.line(x, y - r, x + 2, y - r - 3, LEAF[3]);
  p.tri(x - 4, y - r + 2, x, y - r - 1, x + 4, y - r + 1, LEAF[2]);
}

function counterTop(p) {
  p.shade(0, COUNTER, W, COUNTER + 14, (x, y) => shadeOf(TOP, 0.7 + Math.abs(x - 110) / 90 + (y - COUNTER) / 12, x, y));
  p.rect(0, COUNTER, W, 1, TOP[0]);
  const rng = new Rng(8);
  for (let i = 0; i < 90; i++) {
    const x = rng.int(0, W - 14), y = rng.int(COUNTER + 2, COUNTER + 12), length = rng.int(4, 14), dark = rng.int(0, 1);
    p.rect(x, y, length, 1, TOP[dark ? 3 : 1]);
  }
  for (let x = 37; x < W; x += 73) p.rect(x, COUNTER + 1, 1, 13, TOP[3]);
  p.rect(0, COUNTER + 14, W, 1, TOP[0]);
  p.shade(0, COUNTER + 15, W, COUNTER + 19, (x, y) => shadeOf(TOP.slice(2), (y - COUNTER - 15) / 1.6, x, y));
}

function drawer(p, x) {
  const top = COUNTER + 24;
  p.rect(x, top, 46, H - top, WOOD[2]);
  p.rect(x, top, 46, 2, WOOD[0]);
  p.rect(x, top, 2, H - top, WOOD[1]);
  p.rect(x + 44, top, 2, H - top, WOOD[4]);
  p.rect(x + 5, top + 6, 36, H - top - 6, WOOD[3]);
  p.shade(x + 6, top + 8, x + 40, H, (px, py) => shadeOf(WOOD.slice(1), 1 + (px - x) / 34 + (Math.sin(py * 1.7 + px * 0.21) > 0.8 ? 0.8 : 0), px, py));
  p.rect(x + 16, top + 9, 14, 3, BRASS[2]);
  p.rect(x + 16, top + 9, 14, 1, BRASS[0]);
}

export function drawCounter(frame) {
  outlined(frame, (p) => {
    p.rect(0, COUNTER + 18, W, H - COUNTER - 18, WOOD[4]);
    for (let x = 6; x < W; x += 54) drawer(p, x);
    counterTop(p);
  });
  for (const [x, y, r, tones] of [[14, 148, 8, TOMATO], [29, 153, 6, TOMATO], [206, 149, 8, PEPPER], [191, 154, 6, ONION]]) {
    withShadow(frame, 4, 3, (layer) => outlined(layer, (p) => vegetable(p, x, y, r, tones)));
  }
}
