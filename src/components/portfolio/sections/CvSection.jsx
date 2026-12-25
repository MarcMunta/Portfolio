import React, { useState } from 'react';
import { ArrowUpRight, Download } from 'lucide-react';

import { SmartLink } from '../../ui/SmartLink';
import { Title } from '../../ui/Title';

const pathOf = (format, language) => `docs/cv/marc-muntane-clara-cv-${language}${format === 'ats' ? '-ats' : ''}.pdf`;

export function CvSection({ locale }) {
  const [active, setActive] = useState('visual');
  const { cvSection, labels, language } = locale;
  const selected = cvSection.formats[active];
  const formats = Object.entries(cvSection.formats);

  const handleKeyDown = (event, index) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    let next = index;
    if (step) next = (index + step + formats.length) % formats.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = formats.length - 1;
    else return;
    event.preventDefault();
    const [key] = formats[next];
    setActive(key);
    requestAnimationFrame(() => document.getElementById(`cv-format-${key}`)?.focus());
  };

  return (
    <section id="cv" className="scene cv" data-scene="calm" aria-labelledby="cv-title">
      <div className="shell cv-grid">
        <div className="cv-text">
          <Title id="cv-title">{cvSection.title}</Title>
          <p className="lead" data-quiet="0">
            {cvSection.desc}
          </p>

          <div className="cv-formats" role="tablist" aria-label={cvSection.formatLabel}>
            {formats.map(([key, format], index) => (
              <button
                key={key}
                id={`cv-format-${key}`}
                type="button"
                role="tab"
                aria-selected={active === key}
                aria-controls="cv-preview"
                tabIndex={active === key ? 0 : -1}
                onClick={() => setActive(key)}
                onKeyDown={(event) => handleKeyDown(event, index)}
              >
                <strong>{format.label}</strong>
                <span>{format.description}</span>
              </button>
            ))}
          </div>

          <div className="actions">
            <a href={selected.path} target="_blank" rel="noopener noreferrer" className="button">
              {cvSection.openLabel}
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>
            <a href={selected.path} download className="button button-quiet">
              {cvSection.downloadLabel}
              <Download size={18} aria-hidden="true" />
            </a>
          </div>

          <nav className="links" data-quiet="0" aria-label={cvSection.languageLabel}>
            {['es', 'ca', 'en'].map((code) => (
              <a key={code} href={pathOf(active, code)} target="_blank" rel="noopener noreferrer" className="link" lang={code} aria-current={code === language ? 'true' : undefined}>
                <span>{{ es: 'Español', ca: 'Català', en: 'English' }[code]}</span>
              </a>
            ))}
            <SmartLink href={selected.generalPath} newTab={labels.opensNew}>
              {cvSection.generalLabel}
            </SmartLink>
          </nav>
        </div>

        <div id="cv-preview" className="cv-preview" role="tabpanel" aria-labelledby={`cv-format-${active}`}>
          <a href={selected.path} target="_blank" rel="noopener noreferrer">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={selected.previewPath} src={selected.previewPath} alt={selected.previewAlt} width={1191} height={1685} loading="lazy" decoding="async" />
          </a>
        </div>
      </div>
    </section>
  );
}
