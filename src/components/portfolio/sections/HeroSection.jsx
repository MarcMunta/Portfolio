import React from 'react';
import { ArrowDownRight, Download } from 'lucide-react';

import { AsciiStage } from '../../ascii/AsciiStage';

// The page opens as a poster: Marc, printed in two inks on coloured paper. The
// characters gather out of noise into his face; the cursor is a lens that shows
// the photograph they were set from.
export function HeroSection({ locale, scrollToSection }) {
  const { hero } = locale;

  return (
    <section id="hero" className="hero" aria-labelledby="hero-title" data-ground="signal">
      <AsciiStage figure="portrait" locale={locale} className="hero-stage" />

      <div className="shell hero-front">
        <div className="hero-notes" data-hero-part>
          <p className="hero-status">
            <span className="hero-cursor" aria-hidden="true" />
            {hero.availability}
          </p>
          <p className="hero-hint">
            <span className="hint-pointer">{hero.hint}</span>
            <span className="hint-touch">{hero.touchHint}</span>
          </p>
        </div>

        <div className="hero-copy">
          <h1 id="hero-title" className="hero-name">
            <span className="sr-only">{hero.name}</span>
            {hero.nameLines.map((line) => (
              <span key={line} className="hero-line" aria-hidden="true">
                <span>{line}</span>
              </span>
            ))}
          </h1>

          <div className="hero-text" data-hero-part>
            <p className="hero-role">{hero.role}</p>
            <p className="hero-thesis">{hero.thesis}</p>
            <p className="hero-subtitle">{hero.subtitle}</p>
          </div>

          <div className="hero-actions" data-hero-part>
            <a
              href="#projects"
              onClick={(event) => scrollToSection('projects', event)}
              className="button button-solid"
            >
              {hero.viewProjects}
              <ArrowDownRight size={18} aria-hidden="true" />
            </a>
            <a
              href={locale.cvSection.formats.visual.path}
              target="_blank"
              rel="noopener noreferrer"
              className="button button-line"
            >
              {hero.downloadCv}
              <Download size={17} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
