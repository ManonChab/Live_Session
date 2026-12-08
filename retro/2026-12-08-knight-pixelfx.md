# Retro: Knight theme (code-drawn art with pixelfx)

Scope: the Knight theme, from reviewing pixelfx to wiring it into the app. One
session, five rounds of feedback. The PixelLab guidelines in
[2026-09-27](2026-09-27-pixellab-visual-art.md) still apply to any paid work.

## Spend audit

PixelLab generations: **0**. The cost was rework rounds.

| Work | Status | Root cause |
|---|---|---|
| First three scenes on a flat backdrop | Productive | Cheap way to agree on the knight and the three actions |
| Flat-shaded dragon | **Wasted** (redrawn) | Built to a lower finish than the knight and fire beside it |
| Flat backdrop | **Wasted** (replaced) | Never asked about scenery; the user had to request it |
| Run cycle with feet lifted on the backswing | **Wasted** (fixed) | Not checked frame by frame before showing it |
| Sword-carrying run | **Wasted** (reverted) | Changed arms and added a sword when only the direction was wrong |
| Combo, two-handed grip, log detail, forest, gallop, round moon | Productive | Specific feedback, one pass each |

## Critical retrospective

**Agent:**
- Said pixelfx could not make a character after reading only its README. The
  code showed its fighter is drawn procedurally and can be restyled.
- Fixed a "running backward" report by also redesigning the pose, which threw
  away the arm-waving the user liked.
- Judged motion from still frames in every round; timing was left to the user.
- Did not compare the scene shape (248x120) with the app stage (220x190) until
  integration.

**Collaboration:**
- Feedback on concrete renders was precise and quick to act on. The scene ideas
  (campfire, dragon, fleeing) came early and held.
- The target size and finish level were never stated by either side up front.

## Conclusions

- Code-drawn art makes iteration free, so show a render early.
- Read the source before saying what a tool cannot do.
- Fix only what was reported; keep what the user did not complain about.
- Check a cycle frame by frame before showing it.
- Settle the canvas size before composing scenes.

## Guidelines for next theme creation

1. Before composing, fix the canvas size against the app stage and the floating
   window.
2. Agree the finish level once: shading on creatures, and what the background
   shows.
3. For any walk or run, render every frame enlarged and check which foot is
   lifted, and in which direction it moves.
4. When fixing one complaint about an animation, change nothing else in it.
5. Keep art generators in `scripts/<theme>/` from the first prototype, not in a
   temporary folder.
