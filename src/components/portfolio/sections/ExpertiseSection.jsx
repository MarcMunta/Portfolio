'use client';

import React from 'react';
import { ArrowDownRight } from 'lucide-react';

import { DISCIPLINE_FORM } from '../../../data/portfolioContent';
import { FORM, SCREEN_STAGE, useActiveForm } from '../../../lib/ascii/fieldStore';
import { AsciiStage } from '../../ascii/AsciiStage';
import { SectionHead } from '../../ascii/SectionHead';

// One stage holds still while the three disciplines scroll past it, and the
// field redraws itself as each one reaches the middle of the screen: an
// interface, a cluster of data, a stack of services. On small screens every
// discipline carries its own stage instead, and a phone draws it across the
// whole screen, behind the text.
export function ExpertiseSection({ locale }) {
  const { expertise, projects } = locale;
  const activeForm = useActiveForm();
  const disciplineForms = expertise.groups.map((group) => DISCIPLINE_FORM[group.ink]);
  const sharedForm =
    disciplineForms.find((form) => FORM[form] === activeForm) || disciplineForms[0];

  return (
    <section id="expertise" className="portfolio-section expertise-section" aria-labelledby="expertise-title">
      <div className="section-shell">
        <SectionHead id="expertise-title" title={expertise.title} desc={expertise.desc} />

        <div className="expertise-layout">
          <div className="expertise-stage-column">
            <AsciiStage id="stage-expertise" form={sharedForm} locale={locale} className="expertise-stage" />
          </div>

          <ol className="disciplines">
            {expertise.groups.map((group) => {
              const form = DISCIPLINE_FORM[group.ink];
              const proof = projects.find((project) => project.id === proofId(group.ink));

              return (
                <li
                  key={group.ink}
                  className="discipline"
                  data-form={FORM[form]}
                  data-stage={`stage-${form}-m stage-expertise ${SCREEN_STAGE}`}
                >
                  <AsciiStage
                    id={`stage-${form}-m`}
                    form={form}
                    locale={locale}
                    className="discipline-stage"
                  />
                  <div className="discipline-body" data-reveal>
                    <h3 className="discipline-title">{group.title}</h3>
                    <p className="discipline-desc">{group.description}</p>
                    <ul className="skill-list" aria-label={expertise.columns.tools}>
                      {group.skills.map((skill) => (
                        <li key={skill}>{skill}</li>
                      ))}
                    </ul>
                    {proof ? (
                      <a className="discipline-proof" href={`#app-${proof.id}`}>
                        <span>{expertise.proofLabel}</span>
                        <strong>{proof.title}</strong>
                        <ArrowDownRight size={18} aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

// Product is proven by Klime, data by the data-centre map, systems by Rutia.
const PROOF_BY_INK = { blue: 'klime', yellow: 'cpd', red: 'rutia' };
const proofId = (ink) => PROOF_BY_INK[ink];
