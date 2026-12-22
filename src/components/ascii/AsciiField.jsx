'use client';

import React, { useEffect, useRef } from 'react';

import { fieldStore } from '../../lib/ascii/fieldStore';

// The fixed canvas between the coloured grounds of the page and its text. Any
// element with `data-figure` is a stage: while it is on screen the field prints
// that figure inside it. Any element with `data-ground` is a sheet of coloured
// paper; its inks are read from CSS (--field-*), so a figure crossing from one
// ground to the next changes ink at the edge.

const SHEETS = { marc: 'images/ascii/marc.webp', hoodie: 'images/ascii/hoodie.webp' };
const AWAY = -9999;

function parseHex(value) {
  const hex = value.trim().replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(hex)) return [0.5, 0.5, 0.5];
  return [0, 2, 4].map((offset) => Number.parseInt(hex.slice(offset, offset + 2), 16) / 255);
}

function readInks(element) {
  const styles = getComputedStyle(element);
  const ink = (name) => parseHex(styles.getPropertyValue(`--field-${name}`));
  return {
    tone: Number.parseFloat(styles.getPropertyValue('--field-tone')) || 0,
    dark: ink('dark'),
    light: ink('light'),
    mid: ink('mid'),
    signal: ink('signal'),
  };
}

async function loadSheets() {
  const entries = await Promise.all(
    Object.entries(SHEETS).map(async ([name, src]) => {
      try {
        const image = new Image();
        image.decoding = 'async';
        image.src = src;
        await image.decode();
        return [name, image];
      } catch {
        return [name, null];
      }
    })
  );
  return Object.fromEntries(entries);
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

    const giveUp = () => {
      fieldStore.set({ status: 'unsupported' });
      root.dataset.field = 'off';
    };
    if (!webglAvailable()) {
      giveUp();
      return undefined;
    }

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(pointer: fine)');
    const cleanups = [];
    const listen = (target, type, handler, options) => {
      target.addEventListener(type, handler, options);
      cleanups.push(() => target.removeEventListener(type, handler, options));
    };

    let engine = null;
    let disposed = false;
    let stages = [];
    let grounds = [];
    let inks = new WeakMap();
    let dirty = true;
    let touchUntil = 0;
    let portrait = null;
    const seen = new WeakSet();

    const mutation = new MutationObserver(() => {
      dirty = true;
      engine?.wake();
    });
    mutation.observe(document.body, { childList: true, subtree: true });
    cleanups.push(() => mutation.disconnect());

    const inksOf = (element) => {
      if (!inks.has(element)) inks.set(element, readInks(element));
      return inks.get(element);
    };

    const onFrame = (now, time) => {
      if (dirty) {
        stages = Array.from(document.querySelectorAll('[data-figure]'));
        grounds = Array.from(document.querySelectorAll('[data-ground]'));
        dirty = false;
      }
      const { innerWidth, innerHeight } = window;
      const onScreen = (rect) =>
        rect.width > 1 && rect.height > 1 && rect.bottom > 0 && rect.top < innerHeight && rect.right > 0 && rect.left < innerWidth;

      const sheets = [];
      grounds.forEach((element) => {
        const rect = element.getBoundingClientRect();
        if (!onScreen(rect)) return;
        sheets.push({ x: rect.left, y: rect.top, w: rect.width, h: rect.height, ...inksOf(element) });
      });
      engine.setGrounds(sheets);

      portrait = null;
      const shown = [];
      stages.forEach((element) => {
        const rect = element.getBoundingClientRect();
        if (!onScreen(rect)) {
          seen.delete(element);
          return;
        }
        // A figure gathers once a good part of its stage is in view and lets go
        // when almost none of it is left.
        const visible = Math.min(rect.bottom, innerHeight) - Math.max(rect.top, 0);
        const share = visible / Math.min(rect.height, innerHeight);
        if (share > 0.3) seen.add(element);
        else if (share < 0.06) seen.delete(element);

        const ground = element.closest('[data-ground]');
        const stage = {
          id: element.id,
          figure: element.dataset.figure,
          seen: seen.has(element),
          tone: ground ? inksOf(ground).tone : 1,
          x: rect.left,
          y: rect.top,
          w: rect.width,
          h: rect.height,
        };
        if (stage.figure === 'portrait') portrait = stage;
        shown.push(stage);
      });
      engine.setStages(shown);

      // Without a mouse the lens crosses the face by itself now and then, unless
      // a finger is holding it.
      if (finePointer.matches || motionQuery.matches || now < touchUntil) return;
      const turn = time % 9;
      if (portrait && turn > 3 && turn < 6.6) {
        const t = (turn - 3) / 3.6;
        engine.setLens(
          portrait.x + portrait.w * (0.34 + 0.32 * t),
          portrait.y + portrait.h * (0.44 + 0.1 * Math.sin(t * 5)),
          true
        );
      } else engine.setLens(AWAY, AWAY, false);
    };

    const start = async () => {
      const [{ createAsciiEngine }, { createFigures }, sheets] = await Promise.all([
        import('../../lib/ascii/engine'),
        import('../../lib/ascii/figures'),
        loadSheets(),
      ]);
      const family = getComputedStyle(root).getPropertyValue('--font-mono').trim() || 'monospace';
      try {
        await document.fonts?.load(`600 16px ${family}`);
      } catch {
        // The atlas falls back to whatever monospace face is available.
      }
      if (disposed) return;

      const figures = createFigures({ sheets, small: window.innerWidth < 700 });
      try {
        engine = createAsciiEngine({
          canvas,
          figures,
          fontFamily: family,
          reducedMotion: motionQuery.matches,
          onFrame,
          onResize: (measured) => fieldStore.set(measured),
        });
      } catch {
        giveUp();
        return;
      }
      engine.setPaused(fieldStore.get().paused);
      fieldStore.set({ status: 'running' });
      root.dataset.field = 'on';

      // The other figures are built one by one in idle moments, before the
      // visitor scrolls to them.
      const idle = window.requestIdleCallback || ((callback) => window.setTimeout(callback, 200));
      const prepare = () => {
        const [next] = figures.rest();
        if (disposed || !next) return;
        figures.get(next);
        idle(prepare);
      };
      window.setTimeout(() => idle(prepare), 1800);
    };
    start();

    const inside = (x, y) =>
      portrait && x > portrait.x && x < portrait.x + portrait.w && y > portrait.y && y < portrait.y + portrait.h;

    listen(window, 'scroll', () => engine?.wake(), { passive: true });
    listen(window, 'pointermove', (event) => {
      if (event.pointerType !== 'mouse' || !engine) return;
      engine.setPointer((event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1);
      engine.setLens(event.clientX, event.clientY, Boolean(inside(event.clientX, event.clientY)));
    }, { passive: true });
    listen(document, 'pointerout', (event) => {
      if (event.relatedTarget || !engine) return;
      engine.setPointer(0, 0);
      engine.setLens(AWAY, AWAY, false);
    });

    // Touch has no hover: on the portrait the lens follows the finger, also
    // while it scrolls the page, and lets go a moment after it lifts.
    const onTouch = (event) => {
      const touch = event.touches[0];
      if (!touch || !engine || !inside(touch.clientX, touch.clientY)) return;
      touchUntil = performance.now() + 1600;
      engine.setLens(touch.clientX, touch.clientY, true);
      engine.wake();
    };
    listen(window, 'touchstart', onTouch, { passive: true });
    listen(window, 'touchmove', onTouch, { passive: true });

    let resizeTimer = 0;
    listen(window, 'resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        inks = new WeakMap();
        engine?.resize();
      }, 140);
    });
    cleanups.push(() => window.clearTimeout(resizeTimer));

    const themeObserver = new MutationObserver(() => {
      inks = new WeakMap();
      engine?.wake();
    });
    themeObserver.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    cleanups.push(() => themeObserver.disconnect());

    listen(motionQuery, 'change', () => engine?.setReduced(motionQuery.matches));
    listen(document, 'visibilitychange', () => {
      if (!document.hidden) engine?.wake();
    });
    cleanups.push(fieldStore.subscribe((state) => engine?.setPaused(state.paused)));

    return () => {
      disposed = true;
      cleanups.forEach((cleanup) => cleanup());
      engine?.dispose();
      engine = null;
    };
  }, []);

  return (
    <div className="ascii-field" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
