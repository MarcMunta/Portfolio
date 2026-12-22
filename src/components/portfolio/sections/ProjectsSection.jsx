'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Github } from 'lucide-react';

import { AsciiImage } from '../../ascii/AsciiImage';
import { AsciiStage } from '../../ascii/AsciiStage';
import { SectionHead } from '../../ascii/SectionHead';

// The paper each application is printed on.
const GROUND = { rutia: 'night', cpd: 'paper', klime: 'stone' };

const isTypingTarget = (target) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

export function ProjectsSection({ locale, projects }) {
  const [activeId, setActiveId] = useState(projects[0]?.id);
  const { labels, projectsSection } = locale;

  const jumpTo = useCallback((id, event) => {
    const target = document.getElementById(`app-${id}`);
    if (!target) return;
    event?.preventDefault();

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    setActiveId(id);
    target.focus({ preventScroll: true });
  }, []);

  // The application crossing the middle of the viewport is the active one.
  useEffect(() => {
    const sheets = projects
      .map((project) => document.getElementById(`app-${project.id}`))
      .filter(Boolean);
    if (!sheets.length || !('IntersectionObserver' in window)) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveId(entry.target.dataset.application);
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );

    sheets.forEach((sheet) => observer.observe(sheet));
    return () => observer.disconnect();
  }, [projects]);

  // Keys 1–3 jump straight to an application.
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (isTypingTarget(event.target)) return;

      const index = Number.parseInt(event.key, 10) - 1;
      if (Number.isNaN(index) || !projects[index]) return;

      jumpTo(projects[index].id, event);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [jumpTo, projects]);

  return (
    <section id="projects" aria-labelledby="projects-title">
      <div className="opening" data-ground="paper">
        <div className="shell">
          <SectionHead
            id="projects-title"
            title={projectsSection.title}
            desc={projectsSection.desc}
            aside={
              <p className="key-hint">
                <kbd>1</kbd>
                <kbd>2</kbd>
                <kbd>3</kbd>
                <span>{projectsSection.keyHint}</span>
              </p>
            }
          />

          <nav className="index" aria-label={projectsSection.indexLabel}>
            <ol>
              {projects.map((project, index) => (
                <li key={project.id}>
                  <a
                    href={`#app-${project.id}`}
                    onClick={(event) => jumpTo(project.id, event)}
                    className="index-row"
                    aria-current={project.id === activeId ? 'true' : undefined}
                  >
                    <span className="index-key" aria-hidden="true">
                      {index + 1}
                    </span>
                    <strong>{project.title}</strong>
                    <span>{project.category}</span>
                    <span>{project.status}</span>
                    <ArrowDownRight size={26} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </div>

      {projects.map((project) => (
        <Chapter key={project.id} project={project} labels={labels} locale={locale} />
      ))}
    </section>
  );
}

// An application is a chapter on its own paper: a full-screen poster with its
// figure, then the real screens and what Marc did in it.
function Chapter({ project, labels, locale }) {
  const titleId = `app-${project.id}-title`;

  return (
    <article
      id={`app-${project.id}`}
      className={`chapter chapter-${project.id}`}
      aria-labelledby={titleId}
      data-application={project.id}
      data-ground={GROUND[project.id]}
      tabIndex={-1}
    >
      <div className="poster">
        <AsciiStage figure={project.id} locale={locale} className="poster-stage" />

        <div className="shell poster-front">
          <header className="poster-head">
            <h3 id={titleId} className="poster-title">
              {project.title}
            </h3>
            <p className="poster-meta">
              <span>{project.category}</span>
              <span>{project.status}</span>
            </p>
          </header>

          <div className="poster-lead" data-reveal>
            <p>{project.summary}</p>
            <div className="actions">
              <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className="button button-solid">
                {labels.liveDemo}
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
              {project.repoLinks?.map((repo) => (
                <a
                  key={repo.url}
                  href={repo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="button button-line"
                >
                  <Github size={17} aria-hidden="true" />
                  {labels.sourceCode}
                </a>
              ))}
            </div>
          </div>

          <dl className="facts">
            {project.facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="shell chapter-body">
        <AsciiImage
          src={project.image}
          alt={project.imageAlt}
          width={project.imageWidth}
          height={project.imageHeight}
          className="shot"
        >
          <figcaption>{project.imageAlt}</figcaption>
        </AsciiImage>

        <div className="evidence">
          <h4>{labels.evidence}</h4>
          <ul>
            {project.highlights.map((highlight) => (
              <li key={highlight}>{highlight}</li>
            ))}
          </ul>
        </div>

        <dl className="specs">
          <div>
            <dt>{labels.role}</dt>
            <dd>{project.role}</dd>
          </div>
          <div>
            <dt>{labels.stack}</dt>
            <dd>{project.tags.join(', ')}</dd>
          </div>
        </dl>

        {project.detailImage ? (
          <AsciiImage
            src={project.detailImage}
            alt={project.detailAlt}
            width={project.detailWidth}
            height={project.detailHeight}
            className="shot shot-detail"
          >
            <figcaption>{project.detailAlt}</figcaption>
          </AsciiImage>
        ) : null}
      </div>
    </article>
  );
}
