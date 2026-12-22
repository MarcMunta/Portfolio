import React from 'react';

import { SectionHead } from '../../ascii/SectionHead';

export function ExperienceSection({ locale }) {
  const { experienceSection } = locale;

  return (
    <section id="experience" className="section" aria-labelledby="experience-title" data-ground="paper">
      <div className="shell">
        <SectionHead id="experience-title" title={experienceSection.title} desc={experienceSection.desc} />

        <ol className="log">
          {experienceSection.items.map((item) => {
            const [place, role] = item.title.split(' · ');

            return (
              <li key={`${item.period}-${item.title}`} className="log-row">
                <span className="log-period">{item.period}</span>
                <h3>
                  {place}
                  {role ? <span>{role}</span> : null}
                </h3>
                <div>
                  <p>{item.description}</p>
                  <p className="log-meta">{item.meta}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
