import React from 'react';

import { FORM, SCREEN_STAGE } from '../../../lib/ascii/fieldStore';
import { AsciiStage } from '../../ascii/AsciiStage';
import { SectionHead } from '../../ascii/SectionHead';

// Six roles read as six stops on a double helix drawn by the field, the
// latest at the top, next to the same six as a plain log.
export function ExperienceSection({ locale }) {
  const { experienceSection } = locale;

  return (
    <section
      id="experience"
      className="portfolio-section experience-section"
      aria-labelledby="experience-title"
      data-form={FORM.trajectory}
      data-stage={`stage-trajectory ${SCREEN_STAGE}`}
    >
      <div className="section-shell">
        <SectionHead id="experience-title" title={experienceSection.title} desc={experienceSection.desc} />

        <div className="split-layout split-layout-stage-end">
          <ol className="log">
            {experienceSection.items.map((item) => (
              <li key={`${item.period}-${item.title}`} className="log-entry" data-reveal>
                <span className="log-period">{item.period}</span>
                <div className="log-body">
                  <h3>{item.title}</h3>
                  <p className="log-meta">{item.meta}</p>
                  <p className="log-desc">{item.description}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="split-stage-column">
            <AsciiStage id="stage-trajectory" form="trajectory" locale={locale} className="split-stage" />
          </div>
        </div>
      </div>
    </section>
  );
}
