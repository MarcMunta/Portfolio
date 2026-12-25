import React, { useMemo } from 'react';

import { Title } from '../../ui/Title';

// Studies and jobs on one line of time, newest first, grouped by the year each
// one started. The scene behind shows the year that is being read.
function byYear({ jobs, studies }) {
  const years = new Map();
  [...studies.map((item) => ({ ...item, study: true })), ...jobs].forEach((item) => {
    const year = item.period.slice(0, 4);
    years.set(year, [...(years.get(year) || []), item]);
  });
  return [...years].sort(([a], [b]) => b - a);
}

export function CareerSection({ locale }) {
  const { career } = locale;
  const years = useMemo(() => byYear(career), [career]);

  return (
    <section id="experience" className="scene career" data-scene="years" aria-labelledby="career-title">
      <div className="shell beat beat-open">
        <div className="text">
          <Title id="career-title">{career.title}</Title>
          <p className="lead" data-quiet="0">
            {career.desc}
          </p>
        </div>
      </div>
      <ol className="shell years" id="education">
        {years.map(([year, items]) => (
          <li key={year} data-year={year}>
            <h3 className="sr-only">{year}</h3>
            {items.map((item) => (
              <article key={item.title} data-quiet="0">
                <p className="period">
                  {item.period}
                  <span>{item.study ? career.studyLabel : career.jobLabel}</span>
                  {item.now ? <b>{career.nowLabel}</b> : null}
                </p>
                <h4>{item.title}</h4>
                <p>{item.description}</p>
                <p className="note">{item.meta || career.school}</p>
              </article>
            ))}
          </li>
        ))}
      </ol>
    </section>
  );
}
