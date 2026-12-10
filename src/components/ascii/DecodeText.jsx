'use client';

import React, { useEffect, useRef } from 'react';

import { SCRAMBLE } from '../../lib/ascii/glyphs';
import { gsap } from '../../lib/portfolio/gsap';

// Text that resolves out of the glyph ramp, the way the field resolves out of
// noise. The real words are always in the DOM for assistive technology; only
// the visible copy scrambles, and only when motion is on.
export function DecodeText({ text, className = '', trigger = 'view', delay = 0, duration = 1, chars = SCRAMBLE }) {
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || document.documentElement.dataset.motion !== 'on') return undefined;

    let tween = null;
    let observer = null;
    const run = () => {
      tween = gsap.to(element, {
        duration,
        delay,
        ease: 'none',
        scrambleText: { text, chars, revealDelay: duration * 0.35, speed: 0.7, tweenLength: false },
      });
    };

    if (trigger === 'load') {
      run();
    } else {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          observer.disconnect();
          run();
        },
        { threshold: 0.6 }
      );
      observer.observe(element);
    }

    return () => {
      observer?.disconnect();
      tween?.kill();
      element.textContent = text;
    };
  }, [text, trigger, delay, duration, chars]);

  return (
    <span className={`decode-text ${className}`.trim()}>
      <span className="sr-only">{text}</span>
      <span key={text} ref={ref} className="decode-visual" aria-hidden="true">
        {text}
      </span>
    </span>
  );
}
