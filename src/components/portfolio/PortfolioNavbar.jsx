'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Moon, Pause, Play, Sun } from 'lucide-react';

import { fieldStore, useFieldPaused, useFieldStatus } from '../../lib/ascii/fieldStore';
import { RouteMark } from '../ui/RouteMark';

// The header takes the colours of the sheet of paper it is passing over.
function useGroundUnder(headerRef) {
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const header = headerRef.current;
      if (!header) return;
      const line = header.offsetHeight / 2;
      const under = Array.from(document.querySelectorAll('[data-ground]:not([data-ground] [data-ground])')).find(
        (element) => {
          const rect = element.getBoundingClientRect();
          return rect.top <= line && rect.bottom > line;
        }
      );
      if (under) header.dataset.over = under.dataset.ground;
    };
    const queue = () => {
      if (!raf) raf = window.requestAnimationFrame(read);
    };
    queue();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      window.cancelAnimationFrame(raf);
    };
  }, [headerRef]);
}

export function PortfolioNavbar({
  showNav,
  clickedNav,
  activeSection,
  navItems,
  locale,
  languageOptions,
  language,
  setLanguage,
  theme,
  toggleTheme,
  onNavClick,
}) {
  const headerRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const paused = useFieldPaused();
  const fieldStatus = useFieldStatus();
  const { labels } = locale;
  useGroundUnder(headerRef);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  const handleNavigate = (section, event) => {
    setMenuOpen(false);
    onNavClick(section, event);
  };

  return (
    <header
      ref={headerRef}
      data-over="signal"
      className={`site-header ${showNav || menuOpen ? 'is-visible' : 'is-hidden'} ${
        menuOpen ? 'is-menu-open' : ''
      }`}
    >
      <a className="skip-link" href="#projects">
        {labels.skipToContent}
      </a>
      <nav className="site-nav" aria-label="Portfolio">
        <a
          href="#hero"
          onClick={(event) => handleNavigate('hero', event)}
          className={`brand-link ${clickedNav === 'hero' ? 'nav-clicked' : ''}`}
          aria-label="Marc Muntané Clarà"
        >
          <RouteMark className="brand-mark" />
          <span className="brand-copy">Marc Muntané</span>
        </a>

        <div id="site-index" className="nav-links">
          {navItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(event) => handleNavigate(item.id, event)}
              aria-label={`${labels.goTo} ${item.label}`}
              aria-current={activeSection === item.id ? 'location' : undefined}
              className={`${activeSection === item.id ? 'is-active' : ''} ${
                clickedNav === item.id ? 'nav-clicked' : ''
              }`}
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="nav-actions">
          <div className="language-controls" role="group" aria-label="Idioma · Language">
            {languageOptions.map((option) => (
              <button
                key={option.code}
                type="button"
                lang={option.code}
                onClick={() => setLanguage(option.code)}
                aria-label={`${labels.switchLanguageTo} ${option.label}`}
                aria-pressed={language === option.code}
                className={language === option.code ? 'is-selected' : ''}
              >
                {option.code}
              </button>
            ))}
          </div>

          {fieldStatus === 'running' ? (
            <button
              type="button"
              className="nav-toggle motion-toggle"
              aria-pressed={paused}
              aria-label={paused ? labels.playMotion : labels.pauseMotion}
              onClick={() => fieldStore.set({ paused: !paused })}
            >
              <span className="nav-toggle-glyph" aria-hidden="true">
                {paused ? <Play size={13} /> : <Pause size={13} />}
              </span>
              <span className="nav-toggle-label">{paused ? labels.play : labels.pause}</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? labels.switchToLight : labels.switchToDark}
            className="nav-toggle theme-toggle"
          >
            <span className="nav-toggle-glyph" aria-hidden="true">
              {theme === 'dark' ? <Sun size={13} /> : <Moon size={13} />}
            </span>
            <span className="nav-toggle-label">{theme === 'dark' ? labels.light : labels.dark}</span>
          </button>

          <a
            href="#contact"
            onClick={(event) => handleNavigate('contact', event)}
            className="nav-contact"
          >
            {labels.talkButton}
          </a>

          <button
            type="button"
            className="menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="site-index"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span aria-hidden="true" />
            <span className="sr-only">Menu</span>
          </button>
        </div>
      </nav>
      <span className="site-progress" aria-hidden="true" />
    </header>
  );
}
