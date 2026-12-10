'use client';

import React from 'react';

import { AsciiField } from '../../components/ascii/AsciiField';
import { FieldLabel } from '../../components/ascii/FieldLabel';
import { PortfolioMainSections } from '../../components/portfolio/PortfolioMainSections';
import { PortfolioNavbar } from '../../components/portfolio/PortfolioNavbar';
import { usePortfolioController } from '../../hooks/usePortfolioController';

export default function PortfolioPage() {
  const { state, refs, data, actions } = usePortfolioController();

  return (
    <div className="portfolio-app">
      <AsciiField />
      <FieldLabel locale={data.locale} />
      <PortfolioNavbar
        showNav={state.showNav}
        clickedNav={state.clickedNav}
        activeSection={state.activeSection}
        navItems={data.navItems}
        locale={data.locale}
        languageOptions={data.languageOptions}
        language={state.language}
        setLanguage={actions.setLanguage}
        theme={state.theme}
        toggleTheme={actions.toggleTheme}
        onNavClick={actions.handleNavClick}
      />

      <div ref={refs.contentRef} className="portfolio-content">
        <PortfolioMainSections
          mainRef={refs.mainRef}
          locale={data.locale}
          projects={data.projects}
          scrollToSection={actions.scrollToSection}
        />
      </div>
    </div>
  );
}
