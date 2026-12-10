'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { ArrowUpRight, Github } from 'lucide-react';

import { FORM, SCREEN_STAGE } from '../../../lib/ascii/fieldStore';
import { AsciiImage } from '../../ascii/AsciiImage';
import { AsciiStage } from '../../ascii/AsciiStage';
import { SectionHead } from '../../ascii/SectionHead';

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
    <section id="projects" className="portfolio-section projects-section" aria-labelledby="projects-title">
      <div className="section-shell">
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

        <nav className="project-index" aria-label={projectsSection.indexLabel} data-reveal>
          <ol>
            {projects.map((project, index) => {
              const isActive = project.id === activeId;

              return (
                <li key={project.id}>
                  <a
                    href={`#app-${project.id}`}
                    onClick={(event) => jumpTo(project.id, event)}
                    className={`project-index-row ${isActive ? 'is-active' : ''}`.trim()}
                    aria-current={isActive ? 'true' : undefined}
                  >
                    <span className="project-index-key" aria-hidden="true">
                      {index + 1}
                    </span>
                    <strong>{project.title}</strong>
                    <span className="project-index-category">{project.category}</span>
                    <span className="project-index-status">{project.status}</span>
                  </a>
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="projects-list">
          {projects.map((project, index) => (
            <ProjectArticle
              key={project.id}
              project={project}
              number={index + 1}
              labels={labels}
              locale={locale}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function ProjectArticle({ project, number, labels, locale }) {
  const titleId = `app-${project.id}-title`;
  const stageId = `stage-${project.id}`;

  return (
    <article
      id={`app-${project.id}`}
      className="project"
      aria-labelledby={titleId}
      data-application={project.id}
      data-form={FORM[project.id]}
      data-stage={`${stageId} ${SCREEN_STAGE}`}
      tabIndex={-1}
    >
      <div className="project-stage-column">
        <AsciiStage id={stageId} form={project.id} locale={locale} className="project-stage" />
      </div>

      <div className="project-body">
        <header className="project-head" data-reveal>
          <h3 id={titleId} className="project-title">
            {project.title}
          </h3>
          <p className="project-meta">
            <span className="project-number" aria-hidden="true">
              {String(number).padStart(2, '0')}
            </span>
            <span>{project.category}</span>
            <span>{project.status}</span>
          </p>
          <p className="project-summary">{project.summary}</p>
        </header>

        <dl className="project-facts" data-reveal>
          {project.facts.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>

        <div className="project-actions" data-reveal>
          <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className="button button-ink">
            {labels.liveDemo}
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
          {project.repoLinks?.map((repo) => (
            <a
              key={repo.url}
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
              className="button button-outline"
            >
              <Github size={17} aria-hidden="true" />
              {labels.sourceCode}
            </a>
          ))}
        </div>

        <dl className="project-specs" data-reveal>
          <div>
            <dt>{labels.role}</dt>
            <dd>{project.role}</dd>
          </div>
          <div>
            <dt>{labels.stack}</dt>
            <dd>
              <ul className="tag-list">
                {project.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>

        <AsciiImage
          src={project.image}
          alt={project.imageAlt}
          width={project.imageWidth}
          height={project.imageHeight}
          className="project-shot"
        >
          <figcaption>{project.imageAlt}</figcaption>
        </AsciiImage>

        <div className="project-evidence" data-reveal>
          <h4>{labels.evidence}</h4>
          <ul>
            {project.highlights.map((highlight) => (
              <li key={highlight}>{highlight}</li>
            ))}
          </ul>
        </div>

        {project.detailImage ? (
          <AsciiImage
            src={project.detailImage}
            alt={project.detailAlt}
            width={project.detailWidth}
            height={project.detailHeight}
            className="project-shot project-shot-detail"
          >
            <figcaption>{project.detailAlt}</figcaption>
          </AsciiImage>
        ) : null}
      </div>
    </article>
  );
}
