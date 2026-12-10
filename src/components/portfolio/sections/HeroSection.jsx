import React from 'react';
import { ArrowDownRight, Download } from 'lucide-react';

import { FORM } from '../../../lib/ascii/fieldStore';
import { AsciiStage } from '../../ascii/AsciiStage';
import { DecodeText } from '../../ascii/DecodeText';

// The page opens on Marc himself: the cloud gathers out of noise into his
// portrait, drawn in the same glyphs as everything below. The cursor is a lens
// that reads the portrait as data and shows the photo's colour; every section
// below gives the same points the shape of a real project.
export function HeroSection({ locale, scrollToSection }) {
  const { hero } = locale;

  return (
    <section
      id="hero"
      className="hero-section"
      aria-labelledby="hero-title"
      data-form={FORM.portrait}
      data-stage="stage-portrait"
    >
      <div className="hero-shell">
        <div className="hero-copy">
          <p className="hero-touch" data-hero-part>
            <span className="hint-pointer">{hero.hint}</span>
            <span className="hint-touch">{hero.touchHint}</span>
          </p>

          <h1 id="hero-title" className="hero-name">
            <span className="sr-only">{hero.name}</span>
            {hero.nameLines.map((line, index) => (
              <span key={line} className="hero-name-line" aria-hidden="true">
                <DecodeText text={line} trigger="load" delay={0.35 + index * 0.25} duration={1.4} />
              </span>
            ))}
          </h1>

          <p className="hero-role" data-hero-part>
            {hero.role}
          </p>

          <div className="hero-text" data-hero-part>
            <p className="hero-thesis">{hero.thesis}</p>
            <p className="hero-subtitle">{hero.subtitle}</p>
          </div>

          <div className="hero-actions" data-hero-part>
            <a
              href="#projects"
              onClick={(event) => scrollToSection('projects', event)}
              className="button button-ink"
            >
              {hero.viewProjects}
              <ArrowDownRight size={18} aria-hidden="true" />
            </a>
            <a
              href={locale.cvSection.formats.visual.path}
              target="_blank"
              rel="noopener noreferrer"
              className="button button-outline"
            >
              {hero.downloadCv}
              <Download size={17} aria-hidden="true" />
            </a>
          </div>

          <p className="hero-status" data-hero-part>
            <span className="hero-cursor" aria-hidden="true" />
            {hero.availability}
          </p>
        </div>

        <AsciiStage id="stage-portrait" form="portrait" locale={locale} className="hero-stage">
          <p className="hero-hint" data-hero-part>
            <span className="hint-pointer">{hero.hint}</span>
            <span className="hint-touch">{hero.touchHint}</span>
          </p>
        </AsciiStage>
      </div>

      <a
        href="#projects"
        className="hero-scroll"
        onClick={(event) => scrollToSection('projects', event)}
        aria-hidden="true"
        tabIndex={-1}
      >
        <span>{hero.scrollHint}</span>
        <span className="hero-scroll-track" />
      </a>
    </section>
  );
}
