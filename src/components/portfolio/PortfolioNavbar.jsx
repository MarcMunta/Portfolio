import React, { useEffect, useState } from 'react';
import { Moon, Pause, Play, Sun } from 'lucide-react';

import { filmStore, useFilmPaused, useFilmStatus } from '../../lib/film/store';
import { Mark } from '../ui/Mark';

export function PortfolioNavbar({ showNav, activeSection, navItems, locale, languageOptions, language, setLanguage, theme, toggleTheme, onNavClick }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const paused = useFilmPaused();
  const status = useFilmStatus();
  const { labels } = locale;

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  const navigate = (section, event) => {
    setMenuOpen(false);
    onNavClick(section, event);
  };

  return (
    <header className={`site-header ${showNav || menuOpen ? 'is-visible' : 'is-hidden'} ${menuOpen ? 'is-open' : ''}`}>
      <a className="skip-link" href="#ai">
        {labels.skipToContent}
      </a>
      <nav className="shell site-nav" aria-label="Portfolio">
        <a href="#hero" onClick={(event) => navigate('hero', event)} className="brand" aria-label="Marc Muntané Clarà">
          <Mark className="brand-mark" />
          <span>
            Marc Muntané
          </span>
        </a>

        <div id="site-index" className="nav-links">
          {[...navItems, { id: 'contact', label: labels.talkButton }].map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={item.id.startsWith('app-') ? 'is-project' : undefined}
              onClick={(event) => navigate(item.id, event)}
              aria-current={activeSection === item.id ? 'location' : undefined}
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="nav-tools">
          <div className="languages" role="group" aria-label="Idioma · Language">
            {languageOptions.map((option) => (
              <button key={option.code} type="button" lang={option.code} onClick={() => setLanguage(option.code)} aria-label={`${labels.switchLanguageTo} ${option.label}`} aria-pressed={language === option.code}>
                {option.code}
              </button>
            ))}
          </div>
          {status === 'running' ? (
            <button type="button" className="tool" aria-pressed={paused} aria-label={paused ? labels.playMotion : labels.pauseMotion} title={paused ? labels.playMotion : labels.pauseMotion} onClick={() => filmStore.set({ paused: !paused })}>
              {paused ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
            </button>
          ) : null}
          <button type="button" className="tool" onClick={toggleTheme} aria-label={theme === 'dark' ? labels.switchToLight : labels.switchToDark} title={theme === 'dark' ? labels.switchToLight : labels.switchToDark}>
            {theme === 'dark' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
          </button>
          <button type="button" className="menu-toggle" aria-expanded={menuOpen} aria-controls="site-index" onClick={() => setMenuOpen((open) => !open)}>
            <span aria-hidden="true" />
            <span className="sr-only">{labels.menu}</span>
          </button>
        </div>
      </nav>
    </header>
  );
}
