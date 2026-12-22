import { useSyncExternalStore } from 'react';

// The figures the field can print, in page order. A stage asks for one with
// `data-figure="rutia"`; its caption reads `fig. {FIGURE.rutia}`.
export const FIGURE_KEYS = ['portrait', 'rutia', 'cpd', 'klime', 'product', 'data', 'systems', 'signature'];
export const FIGURE = Object.fromEntries(FIGURE_KEYS.map((key, index) => [key, index]));

// Characters on screen before the field has measured the window.
export const DEFAULT_CELLS = 17000;

// A tiny shared store between the WebGL field and React: how many characters
// cover the window (captions quote it), whether the visitor paused the
// animation, and whether the field could start at all.
const state = { paused: false, status: 'idle', cells: DEFAULT_CELLS };
const listeners = new Set();

export const fieldStore = {
  get: () => state,
  set(patch) {
    let changed = false;
    Object.entries(patch).forEach(([key, value]) => {
      if (state[key] !== value) {
        state[key] = value;
        changed = true;
      }
    });
    if (changed) listeners.forEach((listener) => listener(state));
  },
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};

function useField(selector, serverValue) {
  return useSyncExternalStore(
    fieldStore.subscribe,
    () => selector(state),
    () => serverValue
  );
}

export const useFieldPaused = () => useField((current) => current.paused, false);
export const useFieldStatus = () => useField((current) => current.status, 'idle');
export const useFieldCells = () => useField((current) => current.cells, DEFAULT_CELLS);
