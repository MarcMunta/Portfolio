import React, { useEffect, useState } from 'react';
import { ChevronsDown, Pause } from 'lucide-react';

import { cruiseOnOpen, startCruise, stopCruise, useCruising } from '../../lib/portfolio/cruise';

// Stops the page while it goes down on its own, and sets it going again.
export function CruiseControl({ labels }) {
  const cruising = useCruising();
  const [useful, setUseful] = useState(false);

  useEffect(() => cruiseOnOpen(), []);

  // It has nothing to offer at the end of the page or with reduced motion.
  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      const left = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
      setUseful(!calm.matches && left > 8);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    calm.addEventListener('change', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      calm.removeEventListener('change', update);
    };
  }, []);

  if (!useful) return null;
  const label = cruising ? labels.stopCruise : labels.startCruise;

  return (
    <button type="button" className="cruise" aria-label={label} title={label} onClick={cruising ? stopCruise : startCruise}>
      {cruising ? <Pause size={20} aria-hidden="true" /> : <ChevronsDown size={22} aria-hidden="true" />}
    </button>
  );
}
