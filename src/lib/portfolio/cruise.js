// Plays the page like the film it is: it goes down on its own when it opens,
// slower where there is more to read. The visitor's first scroll, touch, click
// or key takes over, and a button sets it going again.

import { useSyncExternalStore } from 'react';

import { filmStore } from '../film/store';

const WAIT = 1800; // From the first frame of the portrait, in ms.
const PATIENCE = 6000; // If the film never says it is ready.
const WORDS_PER_SECOND = 8;
const SLOWEST = 0.09; // In screens per second.
const FASTEST = 0.24;

const TEXT = '.page :is(h2, h3, p, li, dt, dd)';
// A screen reader follows a link with a click and nothing before it.
const TAKEOVER = ['wheel', 'touchstart', 'pointerdown', 'keydown', 'click'];
// On the way down, so the click on the button that starts it is not one of them.
const LISTEN = { passive: true, capture: true };
// These change nothing about where the visitor wants to be.
const NEUTRAL = '.languages, .tool, .cruise';
const MODIFIERS = ['Shift', 'Control', 'Alt', 'Meta'];

const takesOver = (event) => !MODIFIERS.includes(event.key) && !event.target.closest?.(NEUTRAL);
const furthest = () => document.documentElement.scrollHeight - window.innerHeight;

let running = false;
let halt = () => {};
const listeners = new Set();

const setRunning = (value) => {
  running = value;
  listeners.forEach((listener) => listener());
};

// Every word on screen gets the time it takes to read it.
function paceHere() {
  const screen = window.innerHeight;
  let words = 0;
  document.querySelectorAll(TEXT).forEach((element) => {
    if (element.querySelector('p, li')) return;
    const { top, bottom, height } = element.getBoundingClientRect();
    const seen = Math.min(bottom, screen) - Math.max(top, 0);
    if (seen > 0 && height > 0) words += element.textContent.trim().split(/\s+/).length * (seen / height);
  });
  return Math.min(FASTEST, Math.max(SLOWEST, WORDS_PER_SECOND / Math.max(words, 1)));
}

export function stopCruise() {
  halt();
}

export function startCruise() {
  if (running) return;

  let frame = 0;
  let last = 0;
  let measured = -Infinity;
  let pace = 0;
  let speed = 0;
  let top = window.scrollY;
  let { scrollHeight } = document.documentElement;

  const step = (now) => {
    const delta = last ? Math.min((now - last) / 1000, 0.1) : 0;
    last = now;

    const tall = document.documentElement.scrollHeight;
    if (Math.abs(window.scrollY - top) > 2) {
      // The browser moves the page itself when something above changes height.
      // If nothing did, the visitor is dragging the scrollbar.
      if (tall === scrollHeight) {
        halt();
        return;
      }
      top = window.scrollY;
    }
    scrollHeight = tall;

    if (now - measured > 200) {
      pace = paceHere();
      measured = now;
    }
    speed += (pace - speed) * (1 - Math.exp(-delta * 2));
    top = Math.min(furthest(), top + speed * window.innerHeight * delta);
    window.scrollTo({ top, behavior: 'instant' });

    if (top >= furthest() - 1) halt();
    else frame = requestAnimationFrame(step);
  };

  const handleTakeover = (event) => {
    if (takesOver(event)) halt();
  };
  const unsubscribe = filmStore.subscribe(({ paused }) => {
    if (paused) halt();
  });
  halt = () => {
    cancelAnimationFrame(frame);
    TAKEOVER.forEach((type) => window.removeEventListener(type, handleTakeover, LISTEN));
    unsubscribe();
    halt = () => {};
    setRunning(false);
  };
  TAKEOVER.forEach((type) => window.addEventListener(type, handleTakeover, LISTEN));
  setRunning(true);
  frame = requestAnimationFrame(step);
}

// Sets off once the portrait has been drawn, unless the visitor moves first,
// asked for a section, came back from another page or prefers less motion.
export function cruiseOnOpen() {
  const arrival = performance.getEntriesByType('navigation')[0]?.type;
  if (window.location.hash || arrival === 'back_forward' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};

  let timer = 0;
  let unsubscribe = () => {};
  const cancel = () => {
    window.clearTimeout(timer);
    unsubscribe();
    TAKEOVER.forEach((type) => window.removeEventListener(type, handleTakeover, LISTEN));
  };
  const handleTakeover = (event) => {
    if (takesOver(event)) cancel();
  };
  const leaveIn = (delay) => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      cancel();
      if (!filmStore.get().paused) startCruise();
    }, delay);
  };

  TAKEOVER.forEach((type) => window.addEventListener(type, handleTakeover, LISTEN));
  if (filmStore.get().status === 'idle') {
    leaveIn(PATIENCE);
    unsubscribe = filmStore.subscribe(({ status }) => {
      if (status === 'idle') return;
      unsubscribe();
      leaveIn(WAIT);
    });
  } else {
    leaveIn(WAIT);
  }

  return () => {
    cancel();
    halt();
  };
}

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useCruising = () => useSyncExternalStore(subscribe, () => running, () => false);
