# Update to SITE_BRIEF.md: the waves homepage replaces the clouds

Milestone 1 is done. Since then, Sina found the **actual most recent homepage** of sinasima.com, which was live roughly 2023–2025 and recovered from the Wayback Machine. It's a different site from the 2015 clouds version in `legacy/`. The hero design changes as a result. Nothing else in the plan changes.

## 1. Set up the files (do this first)

The downloaded files should be in `~/Downloads`. If a name has a number added, like `index (1).html`, use the newest copy.

1. Copy `~/Downloads/index.html` to `legacy/waves/index.html`.
2. Replace `SITE_BRIEF.md` at the repo root with `~/Downloads/SITE_BRIEF.md`. It already includes everything in this note.
3. Commit with the message: `Add recovered 2023–2025 waves homepage; update brief`.

If either file is missing, stop and ask Sina.

## 2. What the waves page is

`legacy/waves/index.html` is one file with no dependencies:

- A full-screen `<canvas>` with a **WebGL fragment shader**. **Ten plane waves** (5 base waves plus 5 harmonics at 3× frequency) are summed per pixel. Each wave has a frequency, amplitude, angle and phase, and the angles and phases drift over time, so the interference pattern slowly flows.
- **Color:** the R, G and B channels evaluate the same wave sum at phase offsets of +0, +0.5 and +1.0, each mapped with `0.5*(1+cos(sum))`. This is why the colors shift slowly.
- Wave parameters are randomized on each load.
- Commented-out code shows some unfinished ideas: a mouse "pull" warp, a `snake512.png` texture mask, and a frequency debug overlay.
- Problems with the original:
  - The canvas is a fixed 500×500 stretched to fill the screen, so it looks blurry.
  - It uses the old `experimental-webgl` context.
  - It has no reduced-motion handling, no fallback without WebGL, and never pauses.
  - The `<h1> HI I'M SINA </h1>` is hidden behind the canvas.
  - It declares a global `UNIFORM_ATTRS`.

## 3. What changes in the plan

- **The hero background is now a port of the waves shader,** not the clouds. Keep the math and the look: same wave model, harmonics and RGB phase-offset coloring. Modernize it:
  - Write it as a TypeScript module, `src/components/viz/Waves.ts`, with the shaders in their own files (`waves.vert` / `waves.frag`). Use a WebGL2 context and fall back to WebGL1.
  - Size the canvas to its CSS size × `devicePixelRatio`, capped at 2, so it's sharp.
  - Pause when the tab is hidden or the hero is scrolled off screen (`visibilitychange` and `IntersectionObserver`).
  - Under `prefers-reduced-motion`, draw one still frame (or animate very slowly).
  - With no WebGL support, show a static CSS gradient.
  - Put the hero text ("Hi, I'm Sina." plus the tagline) above the canvas, and keep it readable with a subtle scrim or text shadow. Check contrast.
  - Optional, behind a flag: finish the mouse "pull" warp so the waves bend toward the cursor and settle back. Also consider re-rolling the random waves with a small control or the `R` key, plus a short "how this works" tooltip.
- **The 2015 clouds and bouncing headshot** become an easter egg on the 404 page only.
- **Milestone 2** is now: port the waves shader into the hero (everything above) and build `/resume` from `resume.json` with print styles. Then list the TODOs Sina needs to fill in.
- The `legacy/` folder, including `legacy/waves/`, stays excluded from the build output.

## 4. Then

- If anything from milestone 1 assumed the clouds hero (components, CSS, placeholder markup), remove or rework it.
- Do **milestone 2**, run the site locally, and stop for Sina to review, as before.
