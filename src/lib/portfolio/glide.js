// Carries the page to a section. The target is measured again on every frame,
// because blocks above it can change height on the way, and a slow frame makes
// the trip longer instead of making it leap. Any scroll of the visitor's wins.

const SETTLE = 0.6;
const TAKEOVER = ['wheel', 'touchstart', 'pointerdown', 'keydown'];

const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

let stop = () => {};

export function glideTo(element) {
  stop();

  const targetTop = () => {
    const furthest = document.documentElement.scrollHeight - window.innerHeight;
    return Math.max(0, Math.min(furthest, element.getBoundingClientRect().top + window.scrollY));
  };

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo({ top: targetTop(), behavior: 'instant' });
    return;
  }

  const from = window.scrollY;
  const screens = Math.abs(targetTop() - from) / window.innerHeight;
  const duration = Math.min(1.8, 0.75 + screens * 0.07);
  let frame = 0;
  let last = 0;
  let elapsed = 0;
  let top = targetTop();
  let written = from;

  const step = (now) => {
    elapsed += last ? Math.min((now - last) / 1000, 0.034) : 0;
    last = now;
    const moved = Math.abs(targetTop() - top) > 1;
    // Dragging the scrollbar sends no event of its own: the page is simply not
    // where it was left, although nothing in it has changed.
    if (!moved && Math.abs(window.scrollY - written) > 4) {
      stop();
      return;
    }
    top = targetTop();
    // Once there, it only moves again if late blocks push the section away.
    if (elapsed < duration || written !== top) {
      written = from + (top - from) * ease(Math.min(1, elapsed / duration));
      window.scrollTo({ top: written, behavior: 'instant' });
    }
    if (elapsed < duration + SETTLE) frame = requestAnimationFrame(step);
    else stop();
  };

  stop = () => {
    cancelAnimationFrame(frame);
    TAKEOVER.forEach((type) => window.removeEventListener(type, stop));
    stop = () => {};
  };
  TAKEOVER.forEach((type) => window.addEventListener(type, stop, { passive: true }));
  frame = requestAnimationFrame(step);
}
