import React from 'react';

// The name of a shot. It opens from narrow to wide as it comes on screen.
export function Title({ id, children, long = false }) {
  return (
    <h2 id={id} className={`title ${long ? 'title-long' : ''}`} style={{ '--letters': children.length }} data-reveal data-quiet="0">
      {children}
    </h2>
  );
}
