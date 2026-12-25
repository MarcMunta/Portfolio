import React, { useEffect } from 'react';

import { ActSection } from './sections/ActSection';
import { AskSection } from './sections/AskSection';
import { CareerSection } from './sections/CareerSection';
import { ContactSection } from './sections/ContactSection';
import { CvSection } from './sections/CvSection';
import { HeroSection } from './sections/HeroSection';
import { ProjectSection } from './sections/ProjectSection';

const isTypingTarget = (target) =>
  target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

// Keys 1 to 3 jump straight to a project.
function useProjectKeys(projects, scrollToSection) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || isTypingTarget(event.target)) return;
      const project = projects[Number.parseInt(event.key, 10) - 1];
      if (!project) return;
      scrollToSection(`app-${project.id}`, event);
      document.getElementById(`app-${project.id}`)?.focus({ preventScroll: true });
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [projects, scrollToSection]);
}

// The three things Marc brings are the acts of the page, and each project
// follows the act it proves.
export function PortfolioMainSections({ mainRef, locale, projects, scrollToSection }) {
  const { ai, frontend, contribute } = locale.acts;
  const [rutia, cpd, klime] = projects;
  useProjectKeys(projects, scrollToSection);

  return (
    <div ref={mainRef} className="page">
      <main>
        <HeroSection locale={locale} scrollToSection={scrollToSection} />
        <ActSection act={ai} scene="net" locale={locale}>
          <AskSection locale={locale} />
        </ActSection>
        <ProjectSection project={rutia} locale={locale} first />
        <ProjectSection project={cpd} locale={locale} />
        <ActSection act={frontend} scene="screen" locale={locale} />
        <ProjectSection project={klime} locale={locale} />
        <ActSection act={contribute} scene="arch" locale={locale} />
        <CareerSection locale={locale} />
        <CvSection locale={locale} />
      </main>
      <ContactSection locale={locale} />
    </div>
  );
}
