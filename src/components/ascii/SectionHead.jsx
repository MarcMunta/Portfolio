import React from 'react';

import { DecodeText } from './DecodeText';

// A section opens like a heading in a README: a rule of box-drawing
// characters, then the title, which decodes out of the glyph ramp.
export function SectionHead({ id, title, desc, aside }) {
  return (
    <header className="section-head" data-reveal>
      <span className="section-rule" aria-hidden="true" />
      <h2 id={id} className="section-title">
        <DecodeText text={title} duration={1.1} />
      </h2>
      {desc ? <p className="section-desc">{desc}</p> : null}
      {aside}
    </header>
  );
}
