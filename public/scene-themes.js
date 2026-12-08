// Themes whose art is a finished scene per state (character and background
// together), packed into one sprite sheet each. The sheets are built by
// scripts/<theme>/build.mjs, which renders these same frame numbers.
const SCENE_THEMES = {
  chef: { base: '/art/chef-theme/pixelfx', width: 220, height: 190, frames: 45, columns: 5, frameMs: 1000 / 15 },
  knight: { base: '/art/knight-theme', width: 248, height: 120, frames: 45, columns: 5, frameMs: 1000 / 15 },
};
const SCENE_SHEET_BY_STATE = { idle: 'idle', active: 'working', error: 'error' };

function loadSceneSheet(src) {
  const img = new Image();
  img.src = src;
  return img;
}

const sceneSheets = Object.fromEntries(
  Object.entries(SCENE_THEMES).map(([theme, { base }]) => [
    theme,
    Object.fromEntries(
      Object.values(SCENE_SHEET_BY_STATE).map((name) => [name, loadSceneSheet(`${base}/${name}.png`)])
    ),
  ])
);

// Draws the frame for `state` at time t onto a canvas of the theme's own size.
// Draws nothing until the sheet has loaded.
function renderSceneInto(targetCtx, theme, state, t) {
  const { width, height, frames, columns, frameMs } = SCENE_THEMES[theme];
  const sheet = sceneSheets[theme][SCENE_SHEET_BY_STATE[state] || 'idle'];
  if (!sheet.complete || sheet.naturalWidth === 0) return;

  const frame = Math.floor(t / frameMs) % frames;
  const x = (frame % columns) * width;
  const y = Math.floor(frame / columns) * height;
  targetCtx.imageSmoothingEnabled = false;
  targetCtx.drawImage(sheet, x, y, width, height, 0, 0, width, height);
}
