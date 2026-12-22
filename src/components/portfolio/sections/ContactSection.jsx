import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, Download, Github, Linkedin, Mail } from 'lucide-react';

import { AsciiStage } from '../../ascii/AsciiStage';
import { RouteMark } from '../../ui/RouteMark';

const EMAIL = 'marcmclara@gmail.com';
const GITHUB = 'https://github.com/MarcMunta';
const LINKEDIN = 'https://www.linkedin.com/in/marc-muntan%C3%A9-clar%C3%A0-ab6a0a276/';

// mailto does nothing for anyone without a mail client set up, so the
// address can also be copied. The textarea path covers browsers that refuse
// the async clipboard (plain http, older Safari).
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}

// The page closes on the paper it opened with: the MM monogram, cut in solid.
export function ContactSection({ locale }) {
  const year = new Date().getFullYear();
  const [copied, setCopied] = useState(false);
  const { contact } = locale;

  useEffect(() => {
    if (!copied) return undefined;
    const timer = window.setTimeout(() => setCopied(false), 2400);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleCopy = async () => {
    if (await copyText(EMAIL)) setCopied(true);
  };

  return (
    <footer
      id="contact"
      className="contact"
      aria-labelledby="contact-title"
      data-ground="signal"
    >
      <AsciiStage figure="signature" locale={locale} className="contact-stage" />

      <div className="shell contact-front">
        <div className="contact-main">
          <h2 id="contact-title" className="section-title">
            {locale.contact.title}
          </h2>
          <p>{locale.contact.desc}</p>

          <a href={`mailto:${EMAIL}`} className="contact-email">
            <span className="contact-email-label">
              <Mail size={18} aria-hidden="true" />
              {locale.contact.emailLabel}
            </span>
            <strong>{EMAIL}</strong>
            <ArrowUpRight className="contact-email-arrow" size={32} aria-hidden="true" />
          </a>

          <div className="actions">
            <button
              type="button"
              className={`button button-line contact-copy ${copied ? 'is-done' : ''}`.trim()}
              onClick={handleCopy}
            >
              {copied ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
              {copied ? contact.copiedLabel : contact.copyLabel}
            </button>
            <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className="button button-line">
              <Linkedin size={17} aria-hidden="true" />
              LinkedIn
            </a>
            <a href={GITHUB} target="_blank" rel="noopener noreferrer" className="button button-line">
              <Github size={17} aria-hidden="true" />
              GitHub
            </a>
            <a
              href={locale.cvSection.formats.visual.path}
              target="_blank"
              rel="noopener noreferrer"
              className="button button-line"
            >
              <Download size={17} aria-hidden="true" />
              {contact.cvLabel}
            </a>
          </div>
          <p className="sr-only" role="status">
            {copied ? contact.copiedLabel : ''}
          </p>
        </div>

        <div className="footer-row">
          <div className="footer-sign">
            <RouteMark className="footer-mark" />
            <p>
              © {year} Marc Muntané Clarà
              <span>{locale.footer.colophon}</span>
            </p>
          </div>
          <div className="footer-links">
            <a
              href={GITHUB}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={locale.footer.githubAria}
            >
              <Github size={18} aria-hidden="true" /> GitHub
            </a>
            <a
              href={LINKEDIN}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={locale.footer.linkedinAria}
            >
              <Linkedin size={18} aria-hidden="true" /> LinkedIn
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
