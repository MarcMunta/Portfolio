'use client';

import React, { useEffect, useState } from 'react';

import { FORM_KEYS, useActiveForm, useFieldStage } from '../../lib/ascii/fieldStore';
import { useFigureCaption } from './AsciiStage';

// On a phone most figures are drawn behind the text, across the whole screen,
// so their captions have no frame to sit under. Each time the backdrop takes a
// new form, its caption shows for a few seconds at the foot of the screen, like
// a label beside a picture. Only phones show it (see .field-label).
const SHOWN_FOR = 4200;

export function FieldLabel({ locale }) {
  const form = useActiveForm();
  const stage = useFieldStage();
  const key = FORM_KEYS[form] || FORM_KEYS[0];
  const caption = useFigureCaption(locale, key);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (stage !== 'screen') {
      setShown(false);
      return undefined;
    }
    setShown(true);
    const timer = window.setTimeout(() => setShown(false), SHOWN_FOR);
    return () => window.clearTimeout(timer);
  }, [form, stage]);

  return (
    <p className={`field-label${shown ? ' is-shown' : ''}`} aria-hidden="true">
      <span className="ascii-caption-label">fig. {form}</span>
      <span>{caption}</span>
    </p>
  );
}
