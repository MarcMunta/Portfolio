import React, { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';

import { SmartLink } from '../../ui/SmartLink';
import { Weighted } from '../../ui/Weighted';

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

export function ContactSection({ locale }) {
  const [copied, setCopied] = useState(false);
  const { contact, footer, labels, cvSection } = locale;

  useEffect(() => {
    if (!copied) return undefined;
    const timer = window.setTimeout(() => setCopied(false), 2400);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleCopy = async () => {
    if (await copyText(EMAIL)) setCopied(true);
  };

  return (
    <footer id="contact" className="scene contact" data-scene="farewell" aria-labelledby="contact-title">
      <div className="shell contact-front" data-front="end">
        <h2 id="contact-title" className="contact-title">
          <Weighted text={contact.title} />
        </h2>
        <p className="lead" data-quiet="0">
          {contact.desc}
        </p>
        <a href={`mailto:${EMAIL}`} className="contact-email" data-quiet="0" aria-label={`${contact.emailLabel}: ${EMAIL}`}>
          {EMAIL}
        </a>
        <div className="actions">
          <button type="button" className="button" onClick={handleCopy}>
            {copied ? contact.copiedLabel : contact.copyLabel}
            {copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
          </button>
          <span className="links" data-quiet="0">
            <SmartLink href={LINKEDIN} newTab={labels.opensNew}>
              LinkedIn
            </SmartLink>
            <SmartLink href={GITHUB} newTab={labels.opensNew}>
              GitHub
            </SmartLink>
            <SmartLink href={cvSection.formats.visual.path} newTab={labels.opensNew}>
              {contact.cvLabel}
            </SmartLink>
          </span>
        </div>
        <p className="sr-only" role="status">
          {copied ? contact.copiedLabel : ''}
        </p>
      </div>
      <div className="shell colophon" data-quiet="0">
        <p>© {new Date().getFullYear()} Marc Muntané Clarà</p>
        <p>
          {footer.colophon}{' '}
          <a href={`${GITHUB}/Portfolio`} target="_blank" rel="noopener noreferrer">
            {footer.source}
          </a>
        </p>
      </div>
    </footer>
  );
}
