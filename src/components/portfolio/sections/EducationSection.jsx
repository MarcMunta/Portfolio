import React from 'react';
import { ArrowUpRight } from 'lucide-react';

import { SectionHead } from '../../ascii/SectionHead';

export function EducationSection({ locale }) {
  const { educationSection, projects } = locale;
  const { master } = educationSection;
  const masterProjects = projects.filter((project) => project.master);

  return (
    <section id="education" className="section" aria-labelledby="education-title" data-ground="night">
      <div className="shell">
        <SectionHead id="education-title" title={educationSection.title} desc={educationSection.desc} />

        <div className="studies">
          <article className="master">
            <p className="log-period">{master.period}</p>
            <h3>{master.title}</h3>
            <p className="log-meta">{master.institution}</p>
            <p>{master.description}</p>

            <h4>{master.projectsLabel}</h4>
            <ul>
              {masterProjects.map((project) => (
                <li key={project.id}>
                  <a href={`#app-${project.id}`}>
                    <strong>{project.title}</strong>
                    <ArrowUpRight size={20} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </article>

          <ol className="degrees">
            {educationSection.items.map((item) => (
              <li key={`${item.period}-${item.title}`}>
                <span className="log-period">{item.period}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <p className="log-meta">{item.institution}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
