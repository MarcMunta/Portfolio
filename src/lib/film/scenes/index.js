import { createArch } from './arch';
import { createCalm } from './calm';
import { createFace } from './face';
import { createGarment } from './garment';
import { createNet } from './net';
import { createScreen } from './screen';
import { createCpd, createRutia } from './spain';
import { createYears } from './years';

// A section of the page names its scene with `data-scene`. Scenes that need a
// picture are left out when it could not be loaded, and calm type takes their
// place.
export const SCENES = {
  face: (kit) => (kit.sheets.marc ? createFace(kit) : createCalm()),
  net: createNet,
  rutia: (kit) => (kit.sheets.spain ? createRutia(kit) : createCalm()),
  cpd: (kit) => (kit.sheets.spain ? createCpd(kit) : createCalm()),
  screen: createScreen,
  klime: (kit) => (kit.sheets.hoodie ? createGarment(kit) : createCalm()),
  arch: createArch,
  years: createYears,
  calm: createCalm,
  farewell: (kit) => (kit.sheets.marc ? createFace({ ...kit, out: true }) : createCalm()),
};
