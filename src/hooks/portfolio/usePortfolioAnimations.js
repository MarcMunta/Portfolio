import { useEffect } from 'react';

const REVEAL_SELECTOR = '[data-reveal]:not([data-in])';

// Marks headings and screenshots as they enter the viewport: that is when the
// key word of a heading gains its weight. Everything is readable before that.
// It re-scans when the language changes, because re-keyed rows are new nodes.
export function usePortfolioAnimations({ mainRef, language }) {
  useEffect(() => {
    const root = mainRef.current;
    if (!root) return undefined;

    const motionOn = document.documentElement.dataset.motion === 'on';
    const targets = Array.from(root.querySelectorAll(REVEAL_SELECTOR));

    if (!motionOn || !('IntersectionObserver' in window)) {
      targets.forEach((target) => target.setAttribute('data-in', 'true'));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.setAttribute('data-in', 'true');
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
    );

    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [mainRef, language]);
}
