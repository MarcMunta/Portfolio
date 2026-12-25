import { useSyncExternalStore } from 'react';

// What React needs to know about the film: whether it runs at all and whether
// the visitor has paused it.
const state = { paused: false, status: 'idle' };
const listeners = new Set();

export const filmStore = {
  // When the visitor last asked something: the network scene answers with a
  // stronger wave. It changes nothing in React, so nobody is told.
  pulse: -1e6,
  get: () => state,
  set(patch) {
    const changed = Object.keys(patch).some((key) => state[key] !== patch[key]);
    Object.assign(state, patch);
    if (changed) listeners.forEach((listener) => listener(state));
  },
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};

const useFilm = (selector, server) => useSyncExternalStore(filmStore.subscribe, () => selector(state), () => server);

export const useFilmPaused = () => useFilm((current) => current.paused, false);
export const useFilmStatus = () => useFilm((current) => current.status, 'idle');
