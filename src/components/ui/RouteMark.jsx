import React from 'react';

// The MM monogram drawn as a single route: it leaves an open stop, climbs both
// letters, runs along the baseline between them and arrives at a filled stop,
// the way Rutia plots a delivery. The line uses pathLength=1 so the mark can
// plot itself (see .route-mark in globals.css).
const ROUTE = 'M3 28V4l8 12 8-12v24h8V4l8 12 8-12v24';

export function RouteMark({ className = '', label }) {
  return (
    <svg
      className={`route-mark ${className}`.trim()}
      viewBox="0 0 46 32"
      fill="none"
      role={label ? 'img' : undefined}
      aria-hidden={label ? undefined : 'true'}
      aria-label={label}
      focusable="false"
    >
      <path className="route-mark-line" d={ROUTE} pathLength="1" />
      <circle className="route-mark-start" cx="3" cy="28" r="2.4" />
      <circle className="route-mark-end" cx="43" cy="28" r="3" />
    </svg>
  );
}
