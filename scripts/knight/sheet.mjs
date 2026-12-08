// Packs a theme's frames into the sprite sheet public/scene-themes.js reads.
import { encodePNG } from "./vendor/pixelfx/tools/lib/png.mjs";

export const SHEET_COLUMNS = 5;

/** All frames of one state in a single image, read left to right, top to bottom. */
export function spriteSheet(frames, width, height) {
  const rows = Math.ceil(frames.length / SHEET_COLUMNS), sheetWidth = width * SHEET_COLUMNS;
  const sheet = new Uint8ClampedArray(sheetWidth * height * rows * 4);
  frames.forEach((frame, i) => {
    const left = (i % SHEET_COLUMNS) * width, top = Math.floor(i / SHEET_COLUMNS) * height;
    for (let y = 0; y < height; y++) sheet.set(frame.subarray(y * width * 4, (y + 1) * width * 4), ((top + y) * sheetWidth + left) * 4);
  });
  return encodePNG(sheetWidth, height * rows, sheet);
}
