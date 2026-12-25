import React from 'react';

// Text with some words between asterisks, which are set in the accent colour.
export function Weighted({ text }) {
  return text.split(/\*([^*]+)\*/).map((part, index) => (index % 2 ? <strong key={`${part}-${index}`}>{part}</strong> : part));
}
