'use client';

import React, { useEffect, useRef } from 'react';

import { filmStore } from '../../lib/film/store';

// The camera of the page. Every section with `data-scene` is a shot; scrolling
// through it moves its camera, and the line between two sections is where one
// shot breaks into the next. Elements with `data-quiet` keep the characters
// away from the text, `data-mark` labels are pinned to points of the scene, and
// `data-year` tells the career scene which year is being read.

const SHEETS = {
  marc: 'images/film/marc.webp',
  hoodie: 'images/film/hoodie.webp',
  spain: 'images/film/spain.webp',
  shop: 'images/projects/klime-cover.webp',
};
const TONES = ['ground', 'low', 'mid', 'high', 'accent'];
const LENS = 92;

const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));

const parseHex = (value) => {
  const hex = value.trim().replace('#', '');
  const full = hex.length === 3 ? hex.replace(/./g, '$&$&') : hex;
  if (!/^[0-9a-f]{6}$/i.test(full)) return [0.5, 0.5, 0.5];
  return [0, 2, 4].map((offset) => Number.parseInt(full.slice(offset, offset + 2), 16) / 255);
};

async function loadSheet(src) {
  try {
    const image = new Image();
    image.decoding = 'async';
    image.src = src;
    await image.decode();
    return image;
  } catch {
    return null;
  }
}

// The name next/font gives a family, read from the variable that carries it.
const familyOf = (variable, fallback) => getComputedStyle(document.documentElement).getPropertyValue(variable).trim() || fallback;

export function Film() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = document.documentElement;
    if (!canvas) return undefined;

    const giveUp = () => {
      filmStore.set({ status: 'unsupported' });
      root.dataset.film = 'off';
    };
    if (typeof WebGL2RenderingContext === 'undefined') {
      giveUp();
      return undefined;
    }

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const cleanups = [];
    const listen = (target, type, handler, options) => {
      target.addEventListener(type, handler, options);
      cleanups.push(() => target.removeEventListener(type, handler, options));
    };
    let disposed = false;
    let stop = () => {};
    let wake = () => {};

    const start = async () => {
      const mono = familyOf('--font-mono', 'monospace');
      const display = familyOf('--font-display', 'sans-serif');
      const [{ createFilm }, { SCENES }, { Color, Vector3 }, marc, hoodie, spain, shop] = await Promise.all([
        import('../../lib/film/engine'),
        import('../../lib/film/scenes'),
        import('three'),
        ...Object.values(SHEETS).map(loadSheet),
        // Neither face is used at this weight by the page itself, so the
        // browser has to be asked for them before they are drawn on a canvas.
        document.fonts?.load(`700 20px ${mono}`).catch(() => {}),
        document.fonts?.load(`900 80px ${display}`).catch(() => {}),
      ]);
      if (disposed) return;

      let film = null;
      try {
        film = createFilm({ canvas, fontFamily: mono, photo: marc });
      } catch {
        giveUp();
        return;
      }

      const kit = { sheets: { marc, hoodie, spain, shop }, displayFont: display };
      const scenes = new Map();
      const sceneOf = (name) => {
        if (!scenes.has(name)) scenes.set(name, (SCENES[name] || SCENES.calm)(kit));
        return scenes.get(name);
      };

      let shots = [];
      const paint = (element) => {
        const styles = getComputedStyle(element);
        const look = {};
        TONES.forEach((tone) => {
          look[`${tone}Rgb`] = new Vector3(...parseHex(styles.getPropertyValue(`--${tone}`)));
        });
        look.ground = new Color(look.groundRgb.x, look.groundRgb.y, look.groundRgb.z);
        look.print = look.groundRgb.x * 0.3 + look.groundRgb.y * 0.59 + look.groundRgb.z * 0.11 > 0.5;
        return look;
      };
      const collect = () => {
        shots = Array.from(document.querySelectorAll('[data-scene]')).map((element) => ({
          element,
          name: element.dataset.scene,
          look: paint(element),
          quiet: Array.from(element.querySelectorAll('[data-quiet]')),
          marks: Array.from(element.querySelectorAll('[data-mark]')),
          years: Array.from(element.querySelectorAll('[data-year]')),
          fades: Array.from(element.querySelectorAll('[data-fade]')),
          front: element.querySelector('[data-front]'),
          head: element.querySelector('h1, h2'),
          solid: Array.from(element.querySelectorAll('.actions, [data-quiet]')),
        }));
      };
      collect();

      let frame = 0;
      let last = 0;
      let time = 0;
      let view = window.scrollY;
      let intro = 0;
      let dirty = true;
      const pointer = { x: 0, y: 0, on: false, dx: 0, dy: 0, size: 0 };
      const pace = { frames: 0, sum: 0, cap: 2 };

      // Between a slow machine and sharp type, the type gives way first.
      const watchPace = (elapsed) => {
        if (elapsed > 0.2) return;
        pace.frames += 1;
        pace.sum += elapsed;
        if (pace.frames < 50) return;
        if (pace.sum / pace.frames > 0.026 && pace.cap > 0.75) {
          pace.cap = pace.cap > 1.5 ? 1.25 : pace.cap > 1 ? 1 : 0.75;
          film.setSharpness(pace.cap);
        }
        pace.frames = 0;
        pace.sum = 0;
      };

      const yearOf = (shot, middle) => {
        let best = 2026;
        let least = Infinity;
        shot.years.forEach((element) => {
          const rect = element.getBoundingClientRect();
          const away = Math.abs(clamp(middle, rect.top, rect.bottom) - middle);
          if (away < least) {
            least = away;
            best = Number.parseFloat(element.dataset.year);
          }
        });
        return best;
      };

      const draw = (now) => {
        frame = 0;
        const elapsed = last ? (now - last) / 1000 : 0.016;
        const delta = Math.min(elapsed, 0.05);
        last = now;
        const still = motion.matches;
        const { paused } = filmStore.get();
        const running = !still && !paused;
        if (running) time += delta;

        const scroll = window.scrollY;
        view = still ? scroll : view + (scroll - view) * (1 - Math.exp(-delta * 10));
        if (Math.abs(scroll - view) < 0.4) view = scroll;
        intro = still ? 1 : Math.min(1, intro + delta / 1.5);
        const ease = 1 - Math.exp(-delta * 6);
        const { width, height } = film.layout;
        pointer.dx += ((pointer.on ? (pointer.x / width) * 2 - 1 : 0) - pointer.dx) * ease;
        pointer.dy += ((pointer.on ? (pointer.y / height) * 2 - 1 : 0) - pointer.dy) * ease;
        pointer.size += ((pointer.on ? 1 : 0) - pointer.size) * ease * 1.4;

        const onScreen = [];
        shots.forEach((shot) => {
          const rect = shot.element.getBoundingClientRect();
          shot.shown = rect.bottom > 0 && rect.top < height && rect.height > 0;
          if (!shot.shown) return;
          onScreen.push({ shot, rect });
        });
        if (!onScreen.length) return;
        const pair = onScreen.slice(0, 2);

        const quiets = [];
        // The navigation stays readable while a wave of type goes under it.
        const bar = pair.length > 1 && document.querySelector('.site-header:not(.is-hidden)');
        if (bar) {
          const box = bar.getBoundingClientRect();
          quiets.push({ x: box.left, y: box.top, w: box.width, h: Math.min(box.height, 72), keep: 0 });
        }
        const lag = view - scroll;
        const ready = pair.map(({ shot, rect }) => {
          const scene = sceneOf(shot.name);
          const top = rect.top - lag;
          const p = clamp(-top / Math.max(rect.height - height, 1));
          const enter = clamp((height - top) / height);
          const opening = shot === shots[0] ? intro : 1;
          // The height left free above the text when this shot comes to rest.
          let room = 0.5;
          let floor = 1;
          if (shot.front) {
            const front = shot.front.getBoundingClientRect();
            room = shot.front.dataset.front === 'end' ? 1 - (rect.bottom - front.top) / window.innerHeight : (front.top - rect.top) / height;
            const head = shot.head.getBoundingClientRect();
            floor = room + (head.bottom - front.top) / height;
          }
          // The opening text is gone before it reaches the portrait.
          const gone = shot.fades.length ? clamp((-rect.top / height - (width < height ? 0.03 : 0.24)) / (width < height ? 0.12 : 0.28)) : 0;
          scene.update({
            p,
            enter,
            look: shot.look,
            time,
            delta,
            width,
            height,
            px: still ? 0 : pointer.dx,
            py: still ? 0 : pointer.dy,
            still,
            intro: opening,
            room,
            floor,
            gone,
            pulse: still ? 0 : Math.max(0, 1 - (now - filmStore.pulse) / 1600),
            year: shot.years.length ? yearOf(shot, height * 0.5) : 2026,
          });
          shot.fades.forEach((element) => {
            element.style.opacity = 1 - gone;
          });
          shot.quiet.forEach((element) => {
            const box = element.getBoundingClientRect();
            if (!box.width || box.bottom < -60 || box.top > height + 60) return;
            quiets.push({ x: box.left, y: box.top, w: box.width, h: box.height, keep: Math.max(gone, Number.parseFloat(element.dataset.quiet) || 0) });
          });
          const { look } = shot;
          look.wash = scene.wash * (look.print ? 0.8 : 1);
          look.glow = look.print ? 0 : scene.glow;
          look.shimmer = running ? scene.shimmer : 0;
          look.coarse = still ? 0 : scene.coarse() + (1 - opening) ** 2 * 4.4;
          return { scene, look };
        });

        const lens = [];
        pair.forEach(({ rect }, index) => {
          const map = pointer.size > 0.02 && ready[index].scene.photoMap?.();
          if (map && pointer.y > rect.top && pointer.y < rect.bottom && intro > 0.95) lens.push(map);
        });

        film.render({
          shots: ready,
          edge: pair.length > 1 ? pair[1].rect.top : 0,
          time,
          swell: still ? 0 : 4.15,
          quiets,
          lens: lens.length ? { x: pointer.x, y: pointer.y, r: LENS * pointer.size } : null,
          photoMap: lens[0],
        });

        shots.forEach((shot) => {
          if (!shot.marks.length) return;
          const place = shot.shown ? sceneOf(shot.name).marks?.(width, height) : null;
          const { top, bottom } = shot.element.getBoundingClientRect();
          // From right to left, each name stands above the ones its line of
          // text would run into, so no pole crosses a name.
          const placed = [];
          const solid = place ? shot.solid.map((element) => element.getBoundingClientRect()) : [];
          const spotOf = (element) => place?.[element.dataset.mark];
          [...shot.marks].sort((a, b) => (spotOf(b)?.x || 0) - (spotOf(a)?.x || 0)).forEach((element) => {
            const spot = spotOf(element);
            const lift = spot ? placed.reduce((most, [x, y]) => (x - spot.x < 128 ? Math.max(most, spot.y - y + 19) : most), 0) : 0;
            const inside = spot && spot.seen && spot.x > 8 && spot.x < width - 124 && spot.y - lift > Math.max(top, 0) + 44 && spot.y < Math.min(bottom, height) - 40;
            if (inside) placed.push([spot.x, spot.y - lift]);
            const covered = inside && solid.some((box) => spot.x > box.left - 116 && spot.x < box.right + 8 && spot.y > box.top - 8 && spot.y - lift - 28 < box.bottom + 8);
            element.style.opacity = inside && !covered ? spot.shown : 0;
            if (!inside) return;
            element.style.transform = `translate(${spot.x.toFixed(1)}px, ${(spot.y - lift).toFixed(1)}px)`;
            element.style.setProperty('--lift', `${lift}px`);
          });
        });

        if (running) watchPace(elapsed);
        dirty = false;
        if (running || view !== scroll || pointer.size > 0.02 || intro < 1) wake();
      };

      wake = () => {
        if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
      };
      const refresh = () => {
        dirty = true;
        wake();
      };

      filmStore.set({ status: 'running' });
      root.dataset.film = 'on';
      if (view > window.innerHeight * 0.5) intro = 1;
      wake();

      // The rest of the scenes are built while nothing else happens.
      const waiting = [...new Set(shots.map((shot) => shot.name))];
      const buildNext = async () => {
        const name = waiting.shift();
        if (!name || disposed) return;
        await film.prepare(sceneOf(name));
        if (!disposed) idle = window.setTimeout(buildNext, 60);
      };
      let idle = window.setTimeout(buildNext, 700);
      cleanups.push(() => window.clearTimeout(idle));

      // React replaces nodes when the language or an answer changes.
      let recollect = 0;
      const pages = new MutationObserver((changes) => {
        if (!changes.some((change) => change.type === 'childList' && change.target !== document.head)) return;
        window.clearTimeout(recollect);
        recollect = window.setTimeout(() => {
          collect();
          refresh();
        }, 0);
      });
      pages.observe(document.body, { childList: true, subtree: true });
      const themes = new MutationObserver(() => {
        collect();
        refresh();
      });
      themes.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
      cleanups.push(() => {
        pages.disconnect();
        themes.disconnect();
        window.clearTimeout(recollect);
      });

      let resizing = 0;
      const sizes = new ResizeObserver(() => {
        window.clearTimeout(resizing);
        resizing = window.setTimeout(() => {
          film.resize();
          refresh();
        }, 120);
      });
      sizes.observe(canvas);
      cleanups.push(() => {
        sizes.disconnect();
        window.clearTimeout(resizing);
      });

      cleanups.push(filmStore.subscribe(refresh));
      listen(canvas, 'webglcontextlost', (event) => {
        event.preventDefault();
        giveUp();
      });
      listen(window, 'pointermove', (event) => {
        if (event.pointerType !== 'mouse') return;
        pointer.x = event.clientX;
        pointer.y = event.clientY;
        pointer.on = true;
        wake();
      }, { passive: true });
      listen(document, 'pointerout', (event) => {
        if (!event.relatedTarget) pointer.on = false;
      });
      const touch = (event) => {
        const finger = event.touches[0];
        if (!finger) return;
        pointer.x = finger.clientX;
        pointer.y = finger.clientY - 70;
        pointer.on = true;
        wake();
      };
      listen(window, 'touchstart', touch, { passive: true });
      listen(window, 'touchmove', touch, { passive: true });
      ['touchend', 'touchcancel'].forEach((type) => listen(window, type, () => {
        pointer.on = false;
      }, { passive: true }));

      stop = () => {
        cancelAnimationFrame(frame);
        scenes.forEach((scene) => scene.dispose());
        film.dispose();
      };
      if (dirty) wake();
    };
    start();

    listen(window, 'scroll', () => wake(), { passive: true });
    listen(document, 'visibilitychange', () => wake());
    listen(motion, 'change', () => wake());

    return () => {
      disposed = true;
      cleanups.forEach((cleanup) => cleanup());
      wake = () => {};
      stop();
    };
  }, []);

  return (
    <div className="film" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
