'use client';

import React, { useEffect, useRef } from 'react';

import { DEFAULT_POINTS, SCREEN_STAGE, fieldStore } from '../../lib/ascii/fieldStore';

// The fixed canvas behind the whole page. Any element with `data-form="n"` is a
// trigger: when it crosses the middle of the viewport the field takes form n,
// drawn inside the first visible element named in its `data-stage` (a list of
// ids, so a section can offer a desktop stage and a mobile one). On a phone most
// sections end that list with the screen stage: the figure becomes a faint
// backdrop behind the text instead of a small drawing between paragraphs.

function parseHex(value, fallback) {
  const hex = value.trim().replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(hex)) return fallback;
  return [0, 2, 4].map((offset) => Number.parseInt(hex.slice(offset, offset + 2), 16) / 255);
}

function readColors() {
  const root = document.documentElement;
  const styles = getComputedStyle(root);
  const dark = root.dataset.theme === 'dark';
  return {
    ink: parseHex(styles.getPropertyValue('--field-ink'), dark ? [0.91, 0.9, 0.86] : [0.07, 0.07, 0.07]),
    signal: parseHex(styles.getPropertyValue('--signal'), [0.85, 0.27, 0.1]),
    opacity: dark ? 0.92 : 0.88,
    dark,
  };
}

// A stage may ask, through the CSS property --field-fit, for its figure to cover
// it rather than fit inside it (the phone's portrait poster crops the empty
// sides of the photo). Read once per element and again after a resize.
let fitCache = new WeakMap();
const fitOf = (element) => {
  if (!fitCache.has(element)) {
    const fit = getComputedStyle(element).getPropertyValue('--field-fit').trim();
    fitCache.set(element, fit === 'cover' ? 'cover' : 'contain');
  }
  return fitCache.get(element);
};

const rectOf = (element) => {
  const rect = element.getBoundingClientRect();
  return { x: rect.left, y: rect.top, w: rect.width, h: rect.height, fit: fitOf(element) };
};

function resolveStage(trigger) {
  const ids = (trigger.dataset.stage || '').split(/\s+/).filter(Boolean);
  for (const id of ids) {
    const element = document.getElementById(id);
    if (element && element.offsetWidth > 0 && element.offsetHeight > 0) return element;
  }
  return null;
}

// The hero portrait: a 256x512 sheet with the photo on top and, below, its
// tone, subject mask and edges (scripts/gen_portrait.py). Relative, so it
// resolves under the GitHub Pages base path too.
const PORTRAIT_SRC = 'images/profile/marc-ascii.png';

async function loadPortrait() {
  try {
    const image = new Image();
    image.decoding = 'async';
    image.src = PORTRAIT_SRC;
    await image.decode();
    const width = image.naturalWidth;
    const half = Math.floor(image.naturalHeight / 2);
    const surface = document.createElement('canvas');
    surface.width = width;
    surface.height = image.naturalHeight;
    const context = surface.getContext('2d', { willReadFrequently: true });
    context.drawImage(image, 0, 0);
    const { data } = context.getImageData(0, half, width, half);
    return { image, portrait: { width, height: half, data } };
  } catch {
    return { image: null, portrait: null };
  }
}

function webglAvailable() {
  try {
    return Boolean(document.createElement('canvas').getContext('webgl2'));
  } catch {
    return false;
  }
}

export function AsciiField() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = document.documentElement;
    if (!canvas) return undefined;

    if (!webglAvailable()) {
      fieldStore.set({ status: 'unsupported' });
      root.dataset.field = 'off';
      return undefined;
    }

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(pointer: fine)');
    const cleanups = [];
    let engine = null;
    let disposed = false;
    let triggers = [];
    let triggersDirty = true;
    let activeTrigger = null;
    let autoLens = false;
    let touchUntil = 0;

    const mutation = new MutationObserver(() => {
      triggersDirty = true;
      engine?.wake();
    });
    mutation.observe(document.body, { childList: true, subtree: true });
    cleanups.push(() => mutation.disconnect());

    const onFrame = (now, time) => {
      if (triggersDirty) {
        triggers = Array.from(document.querySelectorAll('[data-form]'));
        triggersDirty = false;
      }

      // Every form follows its own stage, so one scrolling out of view carries
      // its points with it until they leave for the next one.
      const line = window.innerHeight * 0.5;
      let best = null;
      let bestHeight = Infinity;
      let activeStage = null;
      for (const element of triggers) {
        const form = Number(element.dataset.form) || 0;
        const stage = resolveStage(element);
        engine.setStage(form, stage ? rectOf(stage) : null);

        const rect = element.getBoundingClientRect();
        if (rect.height > 0 && rect.top <= line && rect.bottom > line && rect.height < bestHeight) {
          best = element;
          bestHeight = rect.height;
          activeStage = stage;
        }
      }

      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom && triggers.length) {
        best = triggers[triggers.length - 1];
        activeStage = resolveStage(best);
      }
      if (best) activeTrigger = best;
      else if (!activeTrigger) activeTrigger = triggers[0] || null;
      if (!activeTrigger) return;

      const form = Number(activeTrigger.dataset.form) || 0;
      const stage = (best && activeStage) || resolveStage(activeTrigger);
      const placement = stage?.id === SCREEN_STAGE ? 'screen' : 'inline';
      engine.setForm(form);
      fieldStore.set({ activeForm: form, stage: placement });
      if (root.dataset.fieldStage !== placement) root.dataset.fieldStage = placement;

      // A finger on the portrait holds the lens (see onTouch). Without one, and
      // without a mouse, the lens wanders over the face by itself.
      if (now < touchUntil) return;
      if (!finePointer.matches && !motionQuery.matches) {
        if (form === 0 && stage) {
          const rect = rectOf(stage);
          autoLens = true;
          engine.setPointer(
            rect.x + rect.w * (0.5 + 0.3 * Math.sin(time * 0.5)),
            rect.y + rect.h * (0.5 + 0.26 * Math.sin(time * 0.37 + 1.1)),
            true
          );
        } else if (autoLens) {
          autoLens = false;
          engine.setPointer(-9999, -9999, false);
        }
      } else if (autoLens) {
        autoLens = false;
        engine.setPointer(-9999, -9999, false);
      }
    };

    const start = async () => {
      const [{ createAsciiEngine }, { buildForms }, { image, portrait }] = await Promise.all([
        import('../../lib/ascii/engine'),
        import('../../lib/ascii/forms'),
        loadPortrait(),
      ]);
      const family = getComputedStyle(root).getPropertyValue('--font-mono').trim() || 'monospace';
      try {
        await document.fonts?.load(`500 16px ${family}`);
      } catch {
        // The atlas falls back to whatever monospace face is available.
      }
      if (disposed) return;

      const count = window.innerWidth < 700 ? 7000 : DEFAULT_POINTS;
      try {
        engine = createAsciiEngine({
          canvas,
          forms: buildForms(count, { portrait }),
          count,
          fontFamily: family,
          image,
          reducedMotion: motionQuery.matches,
          onFrame,
        });
      } catch {
        fieldStore.set({ status: 'unsupported' });
        root.dataset.field = 'off';
        return;
      }

      engine.setColors(readColors());
      engine.setPaused(fieldStore.get().paused);
      fieldStore.set({ status: 'running', points: count });
      root.dataset.field = 'on';
    };

    start();

    const onScroll = () => engine?.wake();
    window.addEventListener('scroll', onScroll, { passive: true });
    cleanups.push(() => window.removeEventListener('scroll', onScroll));

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        fitCache = new WeakMap();
        engine?.resize();
      }, 140);
    };
    window.addEventListener('resize', onResize);
    cleanups.push(() => {
      window.removeEventListener('resize', onResize);
      window.clearTimeout(resizeTimer);
    });

    const onPointerMove = (event) => {
      if (event.pointerType !== 'mouse') return;
      engine?.setPointer(event.clientX, event.clientY, true);
    };
    const onPointerOut = (event) => {
      if (event.relatedTarget) return;
      engine?.setPointer(-9999, -9999, false);
    };
    // Touch has no hover, so on the portrait the lens follows the finger, also
    // while it scrolls the page, and lets go a moment after it lifts.
    const onTouch = (event) => {
      const touch = event.touches[0];
      if (!touch || !engine || fieldStore.get().activeForm !== 0) return;
      const stage = document.getElementById('stage-portrait');
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      const { clientX: x, clientY: y } = touch;
      if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) return;
      touchUntil = performance.now() + 1600;
      autoLens = true;
      engine.setPointer(x, y, true);
      engine.wake();
    };
    window.addEventListener('touchstart', onTouch, { passive: true });
    window.addEventListener('touchmove', onTouch, { passive: true });
    cleanups.push(() => {
      window.removeEventListener('touchstart', onTouch);
      window.removeEventListener('touchmove', onTouch);
    });

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerout', onPointerOut);
    cleanups.push(() => {
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerout', onPointerOut);
    });

    const themeObserver = new MutationObserver(() => engine?.setColors(readColors()));
    themeObserver.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    cleanups.push(() => themeObserver.disconnect());

    const onMotionChange = () => engine?.setReduced(motionQuery.matches);
    motionQuery.addEventListener('change', onMotionChange);
    cleanups.push(() => motionQuery.removeEventListener('change', onMotionChange));

    cleanups.push(fieldStore.subscribe((state) => engine?.setPaused(state.paused)));

    const onVisibility = () => {
      if (!document.hidden) engine?.wake();
    };
    document.addEventListener('visibilitychange', onVisibility);
    cleanups.push(() => document.removeEventListener('visibilitychange', onVisibility));

    return () => {
      disposed = true;
      delete root.dataset.fieldStage;
      cleanups.forEach((cleanup) => cleanup());
      engine?.dispose();
      engine = null;
    };
  }, []);

  return (
    <div className="ascii-field" aria-hidden="true">
      <canvas ref={canvasRef} />
      <div id={SCREEN_STAGE} className="ascii-screen-stage" />
    </div>
  );
}
