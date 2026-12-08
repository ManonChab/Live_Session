# Chef theme (code-drawn)

The live Chef theme: a front-facing, waist-up chef behind a wooden counter, in
a 16-bit style. Drawn entirely in code, with no PixelLab generations. It
replaces the PixelLab stills in `../pixellab/`, which stay for reference.

| State | File | Scene |
|---|---|---|
| idle | `idle.png` | Wiping the counter and humming while a sauce simmers |
| working | `working.png` | Chopping a carrot, then flipping the pan |
| error | `error.png` | Stove and pan on fire, chef screaming, hat jumping off |

Each sheet holds 45 frames of 220x190, five to a row, played at 15 fps (a 3 s
loop). `portrait.png` is the 96x96 picker card.

## Regenerating

```bash
node scripts/chef/build.mjs
```

`scripts/chef/` holds `scenes.mjs` (poses and timing), `chef.mjs`,
`kitchen.mjs` and `draw.mjs` (the 16-bit look: coloured outlines, dithering,
cast shadows, 15-bit colour). The frame size and count are repeated in
`public/scene-themes.js`; change both together.

## Credit

The drawing engine, flames, smoke and embers come from
[pixelfx](https://github.com/patch-gg/pixelfx) (MIT), vendored under
`scripts/knight/vendor/pixelfx/`. The chef and kitchen are ours.
