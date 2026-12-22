'use client';

import React from 'react';

import { PLOT } from '../../data/plotGeometry';
import { FIGURE, useFieldCells } from '../../lib/ascii/fieldStore';
import { DecodeText } from './DecodeText';

// The room a figure of the field is printed in, and its caption. The canvas
// behind the text does the drawing; this only says where, which and what.

export function useFigureCaption(locale, text) {
  const cells = useFieldCells();
  const values = {
    cells: cells.toLocaleString(locale.code),
    routes: PLOT.stats.routes,
    sites: PLOT.stats.sites,
    viable: PLOT.stats.viableSites,
  };
  return (text || '').replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match);
}

export function AsciiStage({ figure, locale, className = '' }) {
  const caption = useFigureCaption(locale, locale.figures[figure]);

  return (
    <figure className={`stage ${className}`.trim()}>
      <div id={`stage-${figure}`} className="stage-area" data-figure={figure} />
      <figcaption className="stage-caption">
        <span className="stage-number">fig. {FIGURE[figure]}</span>
        <DecodeText text={caption} duration={0.9} />
      </figcaption>
    </figure>
  );
}
