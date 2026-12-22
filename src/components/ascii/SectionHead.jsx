import React from 'react';

export function SectionHead({ id, title, desc, aside }) {
  return (
    <header className="section-head">
      <h2 id={id} className="section-title">
        {title}
      </h2>
      {desc ? <p className="section-desc">{desc}</p> : null}
      {aside}
    </header>
  );
}
