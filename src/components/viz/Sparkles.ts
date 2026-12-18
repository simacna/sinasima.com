/**
 * Sparkle cursor trail, in the spirit of every good 1999 homepage.
 * Spawns a few ✦ glyphs behind the pointer that drift down and fade.
 * No-op under prefers-reduced-motion. Styles live in the page that
 * mounts it (see /spells), under the global .sparkle class.
 */

const SPARKLES = ['✦', '✧', '⋆', '✶'];
const MAX_LIVE = 40;

export function initSparkles(): (() => void) | null {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    return null;

  let live = 0;
  let last = 0;

  const spawn = (event: PointerEvent) => {
    const now = performance.now();
    if (now - last < 40 || live >= MAX_LIVE) return; // throttle
    last = now;

    const sparkle = document.createElement('span');
    sparkle.className = 'sparkle';
    sparkle.textContent =
      SPARKLES[Math.floor(Math.random() * SPARKLES.length)] ?? '✦';
    sparkle.style.left = `${event.clientX + (Math.random() - 0.5) * 24}px`;
    sparkle.style.top = `${event.clientY + (Math.random() - 0.5) * 24}px`;
    sparkle.style.fontSize = `${8 + Math.random() * 10}px`;
    sparkle.style.setProperty('--drift', `${(Math.random() - 0.5) * 60}px`);
    document.body.append(sparkle);
    live++;
    sparkle.addEventListener('animationend', () => {
      sparkle.remove();
      live--;
    });
  };

  window.addEventListener('pointermove', spawn, { passive: true });
  return () => window.removeEventListener('pointermove', spawn);
}
