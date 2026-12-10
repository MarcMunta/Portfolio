'use client';

import React from 'react';

import { PLOT } from '../../data/plotGeometry';
import { FORM, useFieldPoints } from '../../lib/ascii/fieldStore';
import { DecodeText } from './DecodeText';

// The empty frame a figure of the field is drawn into, with its caption. The
// canvas behind the page does the drawing; this only reserves the room, marks
// the corners like a box in a README and says what the figure is.

export function useFigureCaption(locale, form) {
  const points = useFieldPoints();
  const values = {
    points: points.toLocaleString(locale.code),
    routes: PLOT.stats.routes,
    sites: PLOT.stats.sites,
    viable: PLOT.stats.viableSites,
  };
  return (locale.figures[form] || '').replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match);
}

export function AsciiStage({ id, form, locale, className = '', children }) {
  const caption = useFigureCaption(locale, form);

  return (
    <figure id={id} className={`ascii-stage ${className}`.trim()}>
      <div className="ascii-stage-frame" aria-hidden="true">
        <span className="corner corner-tl">+</span>
        <span className="corner corner-tr">+</span>
        <span className="corner corner-bl">+</span>
        <span className="corner corner-br">+</span>
      </div>
      <figcaption className="ascii-caption">
        <span className="ascii-caption-label">fig. {FORM[form]}</span>
        <DecodeText text={caption} duration={0.9} />
      </figcaption>
      {children}
    </figure>
  );
}
