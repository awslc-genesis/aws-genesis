'use client';

import { useState } from 'react';
import { clamp } from '../math.js';
import { useCardMotion } from './useCardMotion.js';
import './TiltedCard.css';

const parseColor = value => {
  const text = String(value || '').trim();
  const hex = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text);
  if (hex) {
    const full = hex[1].length === 3 ? hex[1].replace(/./g, digit => digit + digit) : hex[1];
    return [0, 2, 4].map(index => parseInt(full.slice(index, index + 2), 16));
  }
  const rgb = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(text);
  if (rgb) return [rgb[1], rgb[2], rgb[3]].map(channel => clamp(Math.round(parseFloat(channel)), 0, 255));
  return null;
};

const toLength = value => (typeof value === 'number' ? `${value}px` : value);

export const TiltedCardLayer = ({ depth = 20, className = '', style, children }) => (
  <div className={`tilted-card__layer ${className}`.trim()} style={{ '--tc-depth': depth, ...style }}>
    {children}
  </div>
);

const TiltedCard = ({
  imageSrc,
  intrinsicWidth = 1200,
  intrinsicHeight = 800,
  altText = 'Tilted card image',
  captionText = '',
  containerHeight = '300px',
  containerWidth = '100%',
  imageHeight = '300px',
  imageWidth = '300px',
  scaleOnHover = 1.05,
  rotateAmplitude = 12,
  showTooltip = true,
  overlayContent = null,
  displayOverlayContent = false,
  overlayDepth = 30,
  children,
  backContent = null,
  flipOnClick = true,
  flipped,
  onFlip,
  radius = 15,
  perspective = 800,
  smoothness = 0.6,
  glare = 0.5,
  glareColor,
  shadow = 0.5,
  parallax = 1,
  axis = 'both',
  reverse = false,
  trackWindow = false,
  floating = false,
  gyroscope = true,
  intro = true,
  introDelay = 0,
  onClick,
  className = '',
  style
}) => {
  const [innerFlipped, setInnerFlipped] = useState(false);
  const controlled = typeof flipped === 'boolean';
  const isFlipped = Boolean(backContent) && (controlled ? flipped : innerFlipped);
  const flippable = Boolean(backContent) && flipOnClick;
  const interactive = flippable || Boolean(onClick);

  const { figureRef, bodyRef, shadowRef, captionRef, flipRef } = useCardMotion({
    amplitude: clamp(rotateAmplitude, 0, 60),
    scale: Math.max(0.5, scaleOnHover),
    smoothness: clamp(smoothness, 0, 1),
    glare: clamp(glare, 0, 1),
    shadow: clamp(shadow, 0, 1),
    parallax: Math.max(0, parallax),
    axis,
    reverse,
    trackWindow,
    floating,
    gyroscope,
    intro,
    introDelay: Math.max(0, introDelay),
    interactive,
    flipped: isFlipped,
    tooltip: showTooltip && Boolean(captionText)
  });

  const toggle = () => {
    const next = !isFlipped;
    if (!controlled) setInnerFlipped(next);
    onFlip?.(next);
  };

  const activate = event => {
    if (flipRef.current && !flipRef.current()) return;
    if (flippable) toggle();
    onClick?.(event);
  };

  const onKeyDown = event => {
    if (!interactive || event.target !== event.currentTarget || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    if (flippable) toggle();
    onClick?.(event);
  };

  const corner = toLength(radius);
  const glareRgb = (parseColor(glareColor) || [255, 255, 255]).join(', ');
  const bleed = Math.ceil(Math.sin((clamp(rotateAmplitude, 0, 60) * Math.PI) / 180) * 24 * Math.max(0, parallax)) + 1;

  return (
    <figure
      ref={figureRef}
      className={`tilted-card ${className}`.trim()}
      style={{
        width: toLength(containerWidth),
        height: toLength(containerHeight),
        perspective: toLength(perspective),
        ...style
      }}
      data-interactive={interactive ? '' : undefined}
      data-flipped={isFlipped ? '' : undefined}
      tabIndex={interactive ? 0 : undefined}
      role={interactive ? 'button' : undefined}
      aria-pressed={flippable ? isFlipped : undefined}
      aria-label={interactive ? captionText || altText : undefined}
      onClick={interactive ? activate : undefined}
      onKeyDown={onKeyDown}
    >
      <div
        ref={shadowRef}
        className="tilted-card__shadow"
        aria-hidden="true"
        style={{ width: toLength(imageWidth), height: toLength(imageHeight), borderRadius: corner }}
      />
      <div
        ref={bodyRef}
        className="tilted-card__body"
        style={{
          width: toLength(imageWidth),
          height: toLength(imageHeight),
          '--tc-radius': corner,
          '--tc-glare-rgb': glareRgb
        }}
      >
        <div className="tilted-card__face tilted-card__front">
          {imageSrc && (
            <img
              className="tilted-card__img"
              src={imageSrc}
              width={intrinsicWidth}
              height={intrinsicHeight}
              loading="lazy"
              decoding="async"
              alt={altText}
              draggable={false}
              style={{ '--tc-bleed': `${bleed}px` }}
            />
          )}
          {children}
          <span className="tilted-card__glare" aria-hidden="true" />
          <span className="tilted-card__rim" aria-hidden="true" />
          <span className="tilted-card__edge" aria-hidden="true" />
        </div>
        {backContent && (
          <div className="tilted-card__face tilted-card__back" aria-hidden={!isFlipped}>
            {backContent}
            <span className="tilted-card__glare" aria-hidden="true" />
            <span className="tilted-card__rim" aria-hidden="true" />
            <span className="tilted-card__edge" aria-hidden="true" />
          </div>
        )}
        {displayOverlayContent && overlayContent && (
          <div className="tilted-card__overlay" style={{ '--tc-lift': `${overlayDepth}px` }}>
            {overlayContent}
          </div>
        )}
      </div>
      {showTooltip && captionText && (
        <figcaption ref={captionRef} className="tilted-card__caption">
          {captionText}
        </figcaption>
      )}
    </figure>
  );
};

export default TiltedCard;
