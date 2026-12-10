/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useEffect, useRef } from 'react';

import { RAMP } from '../../lib/ascii/glyphs';
import { gsap } from '../../lib/portfolio/gsap';

// A real screenshot that first prints as coloured ASCII and then develops into
// the picture, line by line, when it scrolls into view. Without motion, or if
// anything fails, the plain image is all there is.

function drawAscii(canvas, image, frame) {
  const width = frame.clientWidth;
  const height = frame.clientHeight;
  if (!width || !height || !image.naturalWidth) return false;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const context = canvas.getContext('2d');
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  context.clearRect(0, 0, width, height);

  const cellW = width < 480 ? 5.4 : 6.6;
  const cellH = (cellW * 16) / 9;
  const cols = Math.floor(width / cellW);
  const rows = Math.floor(height / cellH);
  if (!cols || !rows) return false;

  const sample = document.createElement('canvas');
  sample.width = cols;
  sample.height = rows;
  const sampleContext = sample.getContext('2d', { willReadFrequently: true });
  sampleContext.drawImage(image, 0, 0, cols, rows);
  const { data } = sampleContext.getImageData(0, 0, cols, rows);

  const root = document.documentElement;
  const family = getComputedStyle(root).getPropertyValue('--font-mono').trim() || 'monospace';
  const dark = root.dataset.theme === 'dark';
  const offsetX = (width - cols * cellW) / 2;
  const offsetY = (height - rows * cellH) / 2;

  context.font = `500 ${cellW / 0.6}px ${family}`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const offset = (row * cols + col) * 4;
      const r = data[offset];
      const g = data[offset + 1];
      const b = data[offset + 2];
      const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      const density = dark ? luminance : 1 - luminance;
      const glyph = Math.round(density * (RAMP.length - 1));
      if (glyph <= 0) continue;
      context.fillStyle = `rgb(${r},${g},${b})`;
      context.fillText(RAMP[glyph], offsetX + col * cellW + cellW / 2, offsetY + row * cellH + cellH / 2);
    }
  }

  return true;
}

export function AsciiImage({ src, alt, width, height, className = '', children }) {
  const figureRef = useRef(null);
  const frameRef = useRef(null);
  const imageRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const figure = figureRef.current;
    const frame = frameRef.current;
    const image = imageRef.current;
    const canvas = canvasRef.current;
    if (!figure || !frame || !image || !canvas) return undefined;
    if (document.documentElement.dataset.motion !== 'on') return undefined;

    let observer = null;
    let themeObserver = null;
    let tween = null;
    let revealed = false;

    const prepare = () => {
      const rect = frame.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.9 && rect.bottom > 0) return;
      if (!drawAscii(canvas, image, frame)) return;

      figure.style.setProperty('--develop', '0');
      figure.dataset.ascii = 'ready';

      observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          observer.disconnect();
          revealed = true;
          const state = { progress: 0 };
          tween = gsap.to(state, {
            progress: 1,
            duration: 1.6,
            delay: 0.15,
            ease: 'power2.inOut',
            onUpdate: () => figure.style.setProperty('--develop', state.progress.toFixed(4)),
            onComplete: () => {
              figure.dataset.ascii = 'done';
            },
          });
        },
        { threshold: 0.4 }
      );
      observer.observe(frame);

      themeObserver = new MutationObserver(() => {
        if (!revealed) drawAscii(canvas, image, frame);
      });
      themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    };

    if (image.complete && image.naturalWidth) prepare();
    else image.addEventListener('load', prepare, { once: true });

    return () => {
      image.removeEventListener('load', prepare);
      observer?.disconnect();
      themeObserver?.disconnect();
      tween?.kill();
      figure.style.removeProperty('--develop');
      delete figure.dataset.ascii;
    };
  }, [src]);

  return (
    <figure ref={figureRef} className={`ascii-image ${className}`.trim()}>
      <div ref={frameRef} className="ascii-image-frame">
        <img
          ref={imageRef}
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading="lazy"
          decoding="async"
          draggable="false"
        />
        <canvas ref={canvasRef} aria-hidden="true" />
        <span className="ascii-image-scan" aria-hidden="true" />
      </div>
      {children}
    </figure>
  );
}
