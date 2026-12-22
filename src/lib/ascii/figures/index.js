import { cpdFigure, rutiaFigure } from './maps';
import { sheetFigure } from './sheet';
import { dataFigure, productFigure, signatureFigure, systemsFigure } from './solids';

// Marc fills his stage: the head clears the header and the shirt runs off the
// bottom edge, like a poster. Heights are in half stages.
const poster = (aspect) => {
  const scale = Math.max(1.12, aspect * 0.98);
  return { scale, y: 0.8 - scale * 0.84 };
};

const hoodie = (aspect) => ({ scale: Math.min(1.02, aspect * 1.12) });

// Figures are built the first time they are asked for; `rest` names the ones
// still to build, so they can be prepared while the page is idle. `sheets` holds
// the decoded images of the photographic figures, by name.
export function createFigures({ sheets, small = false }) {
  const recipes = {
    portrait: () => sheets.marc && sheetFigure(sheets.marc, { relief: 0.42, sway: 0.1, contrast: 1.22, frame: poster }),
    rutia: () => rutiaFigure({ detail: small ? 0.55 : 1 }),
    cpd: cpdFigure,
    klime: () => {
      const figure = sheets.hoodie && sheetFigure(sheets.hoodie, { relief: 0.6, sway: 0.3, contrast: 1.1, frame: hoodie });
      // Only the portrait shows its photograph through the lens.
      return figure ? { ...figure, photo: null } : null;
    },
    product: productFigure,
    data: dataFigure,
    systems: systemsFigure,
    signature: signatureFigure,
  };
  const built = new Map();
  const get = (name) => {
    if (!built.has(name)) built.set(name, recipes[name]?.() || null);
    return built.get(name);
  };
  return {
    get,
    rest: () => Object.keys(recipes).filter((name) => !built.has(name)),
    dispose() {
      built.forEach((figure) => figure?.dispose());
      built.clear();
    },
  };
}
