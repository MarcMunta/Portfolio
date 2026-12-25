import React from 'react';
import { ArrowDown, Download } from 'lucide-react';

export function HeroSection({ locale, scrollToSection }) {
  const { hero } = locale;

  return (
    <section id="hero" className="scene hero" data-scene="face" aria-labelledby="hero-title">
      <div className="hero-still" role="img" aria-label={hero.portraitAlt}>
        {/* Only fetched where the film cannot run. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="images/profile/marc-muntane.jpg" alt="" width="460" height="460" loading="lazy" />
      </div>
      <div className="shell hero-front">
        <div className="hero-text" data-fade>
          <p className="hero-claim" data-quiet="0">
            {hero.claim}
          </p>
          <p className="hero-sub" data-quiet="0">
            {hero.subtitle}
          </p>
          <div className="actions">
            <a href="#app-rutia" className="button" onClick={(event) => scrollToSection('app-rutia', event)}>
              {hero.viewProjects}
              <ArrowDown size={18} aria-hidden="true" />
            </a>
            <a href={locale.cvSection.formats.visual.path} download className="button button-quiet">
              {hero.downloadCv}
              <Download size={18} aria-hidden="true" />
            </a>
          </div>
          <p className="hero-open" data-quiet="0">
            {hero.availability}
          </p>
        </div>
        <h1 id="hero-title" className="hero-name" data-front="start">
          <span>Marc</span> <span>Muntané</span>
        </h1>
      </div>
    </section>
  );
}
