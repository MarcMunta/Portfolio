import { useEffect } from 'react';

const REVEAL_SELECTOR = '[data-reveal]:not([data-in]), [data-draw]:not([data-in])';

// The hero entrance is pure CSS (see `html[data-motion='on']` in globals.css),
// so it never waits on JavaScript. This hook only marks sheets and pictograms
// as they enter the viewport: reveals rise in, pictograms draw stroke by stroke.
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
