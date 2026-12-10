'use client';

import React, { useState } from 'react';
import { ArrowUpRight, Download, FileText } from 'lucide-react';

import { AsciiImage } from '../../ascii/AsciiImage';
import { SectionHead } from '../../ascii/SectionHead';

const CV_LANGUAGES = {
  visual: [
    { code: 'ES', path: 'docs/cv/marc-muntane-clara-cv-es.pdf' },
    { code: 'CA', path: 'docs/cv/marc-muntane-clara-cv-ca.pdf' },
    { code: 'EN', path: 'docs/cv/marc-muntane-clara-cv-en.pdf' },
  ],
  ats: [
    { code: 'ES', path: 'docs/cv/marc-muntane-clara-cv-es-ats.pdf' },
    { code: 'CA', path: 'docs/cv/marc-muntane-clara-cv-ca-ats.pdf' },
    { code: 'EN', path: 'docs/cv/marc-muntane-clara-cv-en-ats.pdf' },
  ],
};

export function CvSection({ locale }) {
  const [activeFormat, setActiveFormat] = useState('visual');
  const selectedFormat = locale.cvSection.formats[activeFormat];
  const formatEntries = Object.entries(locale.cvSection.formats);

  const handleFormatKeyDown = (event, index) => {
    const lastIndex = formatEntries.length - 1;
    let nextIndex = index;

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = index === lastIndex ? 0 : index + 1;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = index === 0 ? lastIndex : index - 1;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = lastIndex;
    } else {
      return;
    }

    event.preventDefault();
    const nextFormat = formatEntries[nextIndex][0];
    setActiveFormat(nextFormat);
    requestAnimationFrame(() => document.getElementById(`cv-format-${nextFormat}`)?.focus());
  };

  return (
    <section
      id="cv"
      className="portfolio-section cv-section"
      aria-labelledby="cv-title"
    >
      <div className="section-shell">
        <SectionHead id="cv-title" title={locale.cvSection.title} desc={locale.cvSection.desc} />

        <div className={`cv-showcase cv-showcase-${activeFormat}`} data-reveal>
          <div className="cv-specimen-bar">
            <span aria-live="polite">{selectedFormat.meta}</span>
            <nav className="cv-language-links" aria-label={locale.cvSection.languageLabel}>
              {CV_LANGUAGES[activeFormat].map((option) => {
                const isCurrent = selectedFormat.path === option.path;

                return (
                  <a
                    key={option.code}
                    href={option.path}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-current={isCurrent ? 'page' : undefined}
                  >
                    {option.code}
                  </a>
                );
              })}
            </nav>
          </div>

          <div
            id="cv-preview-panel"
            className="cv-preview-panel"
            role="tabpanel"
            aria-labelledby={`cv-format-${activeFormat}`}
          >
            <a
              href={selectedFormat.path}
              target="_blank"
              rel="noopener noreferrer"
              className="cv-preview-link"
              aria-label={`${locale.cvSection.openLabel}: ${selectedFormat.label}`}
            >
              <div className="cv-preview-toolbar">
                <span>
                  <FileText size={16} aria-hidden="true" />
                  {selectedFormat.previewLabel}
                </span>
                <span>{selectedFormat.meta}</span>
              </div>
              <div className="cv-preview-stage">
                <AsciiImage
                  key={selectedFormat.previewPath}
                  src={selectedFormat.previewPath}
                  alt={selectedFormat.previewAlt}
                  width={1191}
                  height={1685}
                  className="cv-preview-image"
                />
                <span className="cv-preview-open" aria-hidden="true">
                  {locale.cvSection.openLabel}
                  <ArrowUpRight size={17} />
                </span>
              </div>
            </a>
          </div>

          <aside className="cv-summary" aria-labelledby="cv-summary-title">
            <h3 id="cv-summary-title">{locale.cvSection.summaryTitle}</h3>
            <p className="cv-summary-intro">{locale.cvSection.summaryIntro}</p>

            <div className="cv-format-selector" role="tablist" aria-label={locale.cvSection.formatLabel}>
              {formatEntries.map(([formatKey, format], index) => {
                const isActive = activeFormat === formatKey;

                return (
                  <button
                    key={formatKey}
                    id={`cv-format-${formatKey}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls="cv-preview-panel"
                    tabIndex={isActive ? 0 : -1}
                    className={isActive ? 'is-active' : undefined}
                    onClick={() => setActiveFormat(formatKey)}
                    onKeyDown={(event) => handleFormatKeyDown(event, index)}
                  >
                    <span>
                      <strong>{format.label}</strong>
                      <small>{format.description}</small>
                    </span>
                    <em>{format.badge}</em>
                  </button>
                );
              })}
            </div>

            <ul className="cv-facts">
              {locale.cvSection.facts.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>

            <div className="cv-actions">
              <a
                href={selectedFormat.path}
                target="_blank"
                rel="noopener noreferrer"
                className="button button-ink"
              >
                {locale.cvSection.openLabel}
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
              <a href={selectedFormat.path} download className="button button-outline">
                {locale.cvSection.downloadLabel}
                <Download size={18} aria-hidden="true" />
              </a>
            </div>

            <a
              href={selectedFormat.generalPath}
              target="_blank"
              rel="noopener noreferrer"
              className="cv-general-link"
            >
              {locale.cvSection.generalLabel}
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </aside>
        </div>
      </div>
    </section>
  );
}
