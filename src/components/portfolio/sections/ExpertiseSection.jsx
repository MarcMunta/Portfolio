import React from 'react';
import { ArrowDownRight } from 'lucide-react';

import { DISCIPLINE_FIGURE } from '../../../data/portfolioContent';
import { AsciiStage } from '../../ascii/AsciiStage';
import { SectionHead } from '../../ascii/SectionHead';

// Product is proven by Klime, data by the data-centre map, systems by Rutia.
const PROOF = { blue: 'klime', yellow: 'cpd', red: 'rutia' };
const GROUND = { product: 'stone', data: 'night', systems: 'signal' };

// Three disciplines side by side, each on its own paper. The one under the
// pointer, or holding focus, takes room from the others.
export function ExpertiseSection({ locale }) {
  const { expertise, projects } = locale;

  return (
    <section id="expertise" aria-labelledby="expertise-title">
      <div className="opening opening-short" data-ground="paper">
        <div className="shell">
          <SectionHead id="expertise-title" title={expertise.title} desc={expertise.desc} />
        </div>
      </div>

      <ol className="triptych">
        {expertise.groups.map((group) => {
          const figure = DISCIPLINE_FIGURE[group.ink];
          const proof = projects.find((project) => project.id === PROOF[group.ink]);

          return (
            <li key={group.ink} className="panel" data-ground={GROUND[figure]}>
              <AsciiStage figure={figure} locale={locale} className="panel-stage" />
              <div className="panel-body">
                <h3>{group.title}</h3>
                <p>{group.description}</p>
                <p className="panel-tools">
                  <span className="sr-only">{expertise.columns.tools}: </span>
                  {group.skills.join(', ')}
                </p>
                {proof ? (
                  <a className="panel-proof" href={`#app-${proof.id}`}>
                    <span>{expertise.proofLabel}</span>
                    <strong>{proof.title}</strong>
                    <ArrowDownRight size={20} aria-hidden="true" />
                  </a>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
