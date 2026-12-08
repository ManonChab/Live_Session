// Renders the chef theme's art into art/chef-theme/pixelfx/: one sprite sheet per companion state, and a portrait.
// Run with: node scripts/chef/build.mjs
import { writeFileSync, mkdirSync } from "node:fs";
import { createFrame, composite } from "../knight/vendor/pixelfx/src/core/index.js";
import { encodePNG } from "../knight/vendor/pixelfx/tools/lib/png.mjs";
import { spriteSheet } from "../knight/sheet.mjs";
import { renderScene, SCENES } from "./scenes.mjs";
import { drawChef } from "./chef.mjs";
import { W, H } from "./draw.mjs";

const OUT = new URL("../../art/chef-theme/pixelfx/", import.meta.url);
const PORTRAIT = 96;

// the picker card: head and shoulders on transparency, smiling
function portrait() {
  const frame = createFrame(W, H), x = 110, y = 70, left = x - PORTRAIT / 2, top = y - 48;
  // hands hang below the crop
  drawChef(frame, { x, y, eyes: "open", mouth: "smile", left: [x - 30, y + 72], right: [x + 30, y + 72] });
  const picture = composite(frame, new Uint8ClampedArray(W * H * 4), null);
  const square = new Uint8ClampedArray(PORTRAIT * PORTRAIT * 4);
  for (let row = 0; row < PORTRAIT; row++) {
    const start = ((top + row) * W + left) * 4;
    square.set(picture.subarray(start, start + PORTRAIT * 4), row * PORTRAIT * 4);
  }
  return encodePNG(PORTRAIT, PORTRAIT, square);
}

mkdirSync(OUT, { recursive: true });
for (const name of Object.keys(SCENES)) {
  const frames = renderScene(name);
  writeFileSync(new URL(`${name}.png`, OUT), spriteSheet(frames, W, H));
  console.log(name, frames.length, "frames");
}
writeFileSync(new URL("portrait.png", OUT), portrait());
