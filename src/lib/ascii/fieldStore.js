import { useSyncExternalStore } from 'react';

// The figures the field can take, in page order. A section asks for one with
// `data-form={FORM.rutia}`; its caption reads `fig. {FORM.rutia}`.
export const FORM_KEYS = [
  'portrait',
  'rutia',
  'cpd',
  'klime',
  'product',
  'data',
  'systems',
  'trajectory',
  'record',
  'signature',
];

export const FORM = Object.fromEntries(FORM_KEYS.map((key, index) => [key, index]));

// A stage that is the whole screen, below the header. Phones list it last in a
// section's `data-stage`, after the section's own frame, which CSS hides there.
export const SCREEN_STAGE = 'stage-screen';

// Points drawn on wide screens; small screens get fewer (see AsciiField).
export const DEFAULT_POINTS = 14000;

// A tiny shared store between the WebGL field and the React sections: which
// form is on screen (captions follow it), how many points draw it, whether the
// visitor paused the animation, and whether the field could start at all.
// `stage` is 'screen' while a phone draws the form across the whole screen,
// as a backdrop, instead of inside the section's own frame.
const state = { activeForm: 0, stage: 'inline', paused: false, status: 'idle', points: DEFAULT_POINTS };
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

export const useActiveForm = () => useField((current) => current.activeForm, 0);
export const useFieldStage = () => useField((current) => current.stage, 'inline');
export const useFieldPaused = () => useField((current) => current.paused, false);
export const useFieldStatus = () => useField((current) => current.status, 'idle');
export const useFieldPoints = () => useField((current) => current.points, DEFAULT_POINTS);
