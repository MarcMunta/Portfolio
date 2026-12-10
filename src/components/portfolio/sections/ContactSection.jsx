import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, Download, Github, Linkedin, Mail } from 'lucide-react';

import { FORM } from '../../../lib/ascii/fieldStore';
import { AsciiStage, useFigureCaption } from '../../ascii/AsciiStage';
import { DecodeText } from '../../ascii/DecodeText';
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

// The field ends where it began, on one route: the MM of the signature.
export function ContactSection({ locale }) {
  const year = new Date().getFullYear();
  const colophon = useFigureCaption({ ...locale, figures: { colophon: locale.footer.colophon } }, 'colophon');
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
      className="contact-section"
      aria-labelledby="contact-title"
      data-form={FORM.signature}
      data-stage="stage-signature"
    >
      <div className="section-shell contact-shell">
        <div className="contact-main" data-reveal>
          <span className="section-rule" aria-hidden="true" />
          <h2 id="contact-title">
            <DecodeText text={locale.contact.title} duration={1.2} />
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

          <div className="contact-tools">
            <button
              type="button"
              className={`button button-outline contact-copy ${copied ? 'is-done' : ''}`.trim()}
              onClick={handleCopy}
            >
              {copied ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
              {copied ? contact.copiedLabel : contact.copyLabel}
            </button>
            <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className="button button-outline">
              <Linkedin size={17} aria-hidden="true" />
              LinkedIn
            </a>
            <a href={GITHUB} target="_blank" rel="noopener noreferrer" className="button button-outline">
              <Github size={17} aria-hidden="true" />
              GitHub
            </a>
            <a
              href={locale.cvSection.formats.visual.path}
              target="_blank"
              rel="noopener noreferrer"
              className="button button-outline"
            >
              <Download size={17} aria-hidden="true" />
              {contact.cvLabel}
            </a>
          </div>
          <p className="sr-only" role="status">
            {copied ? contact.copiedLabel : ''}
          </p>
        </div>

        <AsciiStage id="stage-signature" form="signature" locale={locale} className="contact-stage" />

        <div className="footer-row">
          <div className="footer-sign">
            <RouteMark className="footer-mark" />
            <p>
              © {year} Marc Muntané Clarà
              <span>{colophon}</span>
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
