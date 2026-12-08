# Retro: Chef redrawn in code

Scope: replacing the still PixelLab chef with an animated, code-drawn one.
Follows the [Knight retro](2026-12-08-knight-pixelfx.md); the PixelLab
guidelines in [2026-09-27](2026-09-27-pixellab-visual-art.md) still apply to
any paid work.

## Spend audit

PixelLab generations: **0**. Three rounds.

| Work | Status | Root cause |
|---|---|---|
| First version, flat shading and black outlines | **Wasted** (restyled) | Finish level not agreed first, although the Knight retro said to |
| 16-bit pass | Productive | One clear request, one pass |
| Tasting idle | **Wasted** (replaced) | Actions were proposed and built without a yes on them |
| Counter-wiping idle | Productive | |

## Critical retrospective

**Agent:**
- Skipped the previous retro's own guideline 2 (agree the finish level) and
  paid for it with a restyle.
- Offered to reuse the pixelfx skeleton before checking it suited a
  front-facing, waist-up character. It did not.
- Judged motion from still frames again.

**What went well:**
- Generator kept in `scripts/chef/` from the first draft.
- Canvas matched the app stage from the start, so nothing needed resizing.
- The old chef spec (front-facing, waist-up) carried the identity over.

## Conclusions

- A written guideline only helps if it is applied before the first render.
- Check a library part fits the framing before offering it.

## Guidelines for next theme creation

1. Before the first render, ask one question covering finish level and the
   three actions.
2. Start new art from `scripts/chef/draw.mjs` if a 16-bit look is wanted.
3. Play the animation, not just stills, before calling it ready.
