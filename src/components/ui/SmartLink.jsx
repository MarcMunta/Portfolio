import React from 'react';
import { ArrowDown, ArrowUpRight, Mail } from 'lucide-react';

// A link says where it goes: further down this page, to an email, or away.
export function SmartLink({ href, children, className = 'link', newTab, ...rest }) {
  const inside = href.startsWith('#');
  const mail = href.startsWith('mailto:');
  const away = !inside && !mail;
  const Icon = inside ? ArrowDown : mail ? Mail : ArrowUpRight;
  return (
    <a href={href} className={className} {...(away ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>
      <span>{children}</span>
      <Icon size="1em" aria-hidden="true" />
      {away && newTab ? <span className="sr-only">, {newTab}</span> : null}
    </a>
  );
}
