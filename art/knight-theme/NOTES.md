# Knight theme

A silver knight with a red plume in a night forest. Drawn entirely in code:
no PixelLab generations and no API key.

| State | File | Scene |
|---|---|---|
| idle | `idle.png` | Resting on a log by the campfire |
| working | `working.png` | Three-stroke sword combo against a dragon |
| error | `error.png` | Fleeing the galloping, fire-breathing dragon |

Each sheet holds 45 frames of 248x120, five to a row, played at 15 fps (a 3 s
loop). `portrait.png` is the 96x96 picker card, a head-and-shoulders view on
transparency, matching the Developer portrait.

## Regenerating

```bash
node scripts/knight/build.mjs
```

The scenes are in `scripts/knight/`: `build.mjs` (poses and timing),
`dragon.mjs`, `forest.mjs`, `portrait.mjs`, `draw.mjs` (shared helpers). The frame size, frame
count and column count are repeated in `public/scene-themes.js`; change both
together.

## Credit

The knight's skeleton, the sword moves and the fire effects come from
[pixelfx](https://github.com/patch-gg/pixelfx) (MIT, commit `5294518`). The
files the generator needs are copied into `scripts/knight/vendor/pixelfx/` with
its `LICENSE` and `NOTICE.md`.

One file is modified: `src/core/rig.js`, where the grey practice dummy became a
knight (silver plates, visor slit, red plume and chest badge). Updating pixelfx
means reapplying that change. The dragon, forest, log and poses are ours.
