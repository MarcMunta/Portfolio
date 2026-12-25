'use client';

import React from 'react';

import { Film } from '../../components/film/Film';
import { CruiseControl } from '../../components/portfolio/CruiseControl';
import { PortfolioMainSections } from '../../components/portfolio/PortfolioMainSections';
import { PortfolioNavbar } from '../../components/portfolio/PortfolioNavbar';
import { usePortfolioController } from '../../hooks/usePortfolioController';

export default function PortfolioPage() {
  const { state, refs, data, actions } = usePortfolioController();

  return (
    <>
      <Film />
      <PortfolioNavbar
        showNav={state.showNav}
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
      <CruiseControl labels={data.locale.labels} />
      <PortfolioMainSections mainRef={refs.mainRef} locale={data.locale} projects={data.projects} scrollToSection={actions.scrollToSection} />
    </>
  );
}
