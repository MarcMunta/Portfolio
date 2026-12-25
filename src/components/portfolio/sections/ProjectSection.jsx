import React from 'react';
import { ArrowUpRight } from 'lucide-react';

import { Title } from '../../ui/Title';
import { Weighted } from '../../ui/Weighted';

export function ProjectSection({ project, locale, first = false }) {
  const { labels, language } = locale;
  const titleId = `app-${project.id}-title`;
  const number = new Intl.NumberFormat(language, { minimumFractionDigits: 1 });

  return (
    <section id={`app-${project.id}`} className={`scene project project-${project.id}`} data-scene={project.id} aria-labelledby={titleId} tabIndex={-1}>
      {first ? <span id="projects" className="anchor" /> : null}
      <div className="marks" aria-hidden="true">
        {project.depot ? (
          <span className="mark" data-mark="depot">
            {project.depot}
          </span>
        ) : null}
        {project.marks?.map(([id, name, score]) => (
          <span key={id} className="mark" data-mark={id}>
            {name} <b>{number.format(score)}</b>
          </span>
        ))}
      </div>

      <div className="shell beat beat-open">
        <div className="text">
          <Title id={titleId} long={project.title.length > 12}>
            {project.title}
          </Title>
          <p className="kind" data-quiet="0">
            {project.kind}
          </p>
          <p className="lead" data-quiet="0">
            {project.summary}
          </p>
          <div className="actions">
            <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className="button">
              {labels.liveDemo}
              <ArrowUpRight size={18} aria-hidden="true" />
              <span className="sr-only">
                {project.title}, {labels.opensNew}
              </span>
            </a>
            {project.repoUrl ? (
              <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className="button button-quiet">
                {labels.sourceCode}
                <ArrowUpRight size={18} aria-hidden="true" />
                <span className="sr-only">
                  {project.title}, {labels.opensNew}
                </span>
              </a>
            ) : null}
          </div>
        </div>
      </div>

      <div className="shell beat">
        <p className="text result" data-quiet="0">
          <Weighted text={project.result} />
        </p>
      </div>

      <div className="shell proof">
        <Shot image={project.image} alt={project.imageAlt} href={project.demoUrl} />
        <dl className="points" data-quiet="0">
          {project.points.map(([term, text]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{text}</dd>
            </div>
          ))}
          <div>
            <dt>{labels.stack}</dt>
            <dd>{project.tags.join(', ')}</dd>
          </div>
        </dl>
        {project.detail ? <Shot image={project.detail} alt={project.detailAlt} href={project.demoUrl} wide /> : null}
        <p className="note figure-note" data-quiet="0">
          {project.figure}
        </p>
      </div>
    </section>
  );
}

function Shot({ image: [src, width, height], alt, href, wide }) {
  return (
    <figure className={`shot ${wide ? 'shot-wide' : ''}`}>
      <a href={href} target="_blank" rel="noopener noreferrer">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} width={width} height={height} loading="lazy" decoding="async" />
      </a>
    </figure>
  );
}
