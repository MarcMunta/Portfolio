import React from 'react';

import { SmartLink } from '../../ui/SmartLink';
import { Title } from '../../ui/Title';

// One of the three things the page is about: AI, frontend and teamwork.
export function ActSection({ act, scene, locale, children }) {
  const { labels, acts } = locale;

  return (
    <section id={act.id} className={`scene act act-${act.id}`} data-scene={scene} aria-labelledby={`${act.id}-title`}>
      <div className="shell beat beat-open">
        <div className="text">
          <Title id={`${act.id}-title`}>{act.title}</Title>
          <p className="lead" data-quiet="0">
            {act.lead}
          </p>
        </div>
      </div>
      <div className="shell beat">
        <div className="text" data-quiet="0">
          <ul className="facts">
            {act.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          <p className="note">{act.tools}</p>
          <p className="links">
            <span className="links-label">{acts.proofLabel}</span>
            {act.proof.map(([label, href]) => (
              <SmartLink key={label} href={href} newTab={labels.opensNew}>
                {label}
              </SmartLink>
            ))}
          </p>
        </div>
      </div>
      {children}
    </section>
  );
}
