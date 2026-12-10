import React from 'react';
import { ArrowDownRight } from 'lucide-react';

import { FORM, SCREEN_STAGE } from '../../../lib/ascii/fieldStore';
import { AsciiStage } from '../../ascii/AsciiStage';
import { SectionHead } from '../../ascii/SectionHead';

export function EducationSection({ locale }) {
  const { educationSection, projects } = locale;
  const { master } = educationSection;
  const masterProjects = projects.filter((project) => project.master);

  return (
    <section
      id="education"
      className="portfolio-section education-section"
      aria-labelledby="education-title"
      data-form={FORM.record}
      data-stage={`stage-record ${SCREEN_STAGE}`}
    >
      <div className="section-shell">
        <SectionHead id="education-title" title={educationSection.title} desc={educationSection.desc} />

        <div className="split-layout split-layout-stage-start">
          <div className="split-stage-column">
            <AsciiStage id="stage-record" form="record" locale={locale} className="split-stage" />
          </div>

          <div className="education-body">
            <article className="education-master" data-reveal>
              <p className="education-period">{master.period}</p>
              <h3>{master.title}</h3>
              <p className="education-institution">{master.institution}</p>
              <p className="education-desc">{master.description}</p>

              <p className="education-projects-label">{master.projectsLabel}</p>
              <ul className="education-projects">
                {masterProjects.map((project) => (
                  <li key={project.id}>
                    <a href={`#app-${project.id}`} className="education-project">
                      <span>
                        <small>{project.status}</small>
                        <strong>{project.title}</strong>
                      </span>
                      <ArrowDownRight size={18} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </article>

            <ol className="log log-compact">
              {educationSection.items.map((item) => (
                <li key={`${item.period}-${item.title}`} className="log-entry" data-reveal>
                  <span className="log-period">{item.period}</span>
                  <div className="log-body">
                    <h3>{item.title}</h3>
                    <p className="log-meta">{item.institution}</p>
                    <p className="log-desc">{item.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
