// Tells who moved the page while it travels on its own. The browser does it
// once, by a little, to keep the text still when a block near it changes
// height. Dragging the scrollbar sends no event, but it moves the page frame
// after frame, or a long way.

const WITHIN = 500;

export function watchGrip() {
  let moves = [];

  return (away, now) => {
    if (Math.abs(away) <= 2) return false;
    if (Math.abs(away) > window.innerHeight / 4) return true;
    moves = [...moves.filter((time) => now - time < WITHIN), now];
    return moves.length > 2;
  };
}
