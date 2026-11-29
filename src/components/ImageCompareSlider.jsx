import React, { useRef, useState } from 'react';
import { ChevronsLeftRight } from 'lucide-react';

export default function ImageCompareSlider({
  beforeSrc,
  beforeAlt,
  beforeLabel,
  beforeClassName = '',
  afterSrc,
  afterAlt,
  afterLabel,
  afterClassName = '',
  initialPosition = 50,
  className = '',
}) {
  const [position, setPosition] = useState(initialPosition);
  const [dragging, setDragging] = useState(false);
  const containerRef = useRef(null);

  function updatePositionFromClientX(clientX) {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || !rect.width) return;
    const next = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(100, Math.max(0, next)));
  }

  function handlePointerDown(event) {
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setDragging(true);
    updatePositionFromClientX(event.clientX);
  }

  function handlePointerMove(event) {
    if (!dragging) return;
    updatePositionFromClientX(event.clientX);
  }

  function handlePointerUp(event) {
    if (!dragging) return;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
    setDragging(false);
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setPosition((prev) => Math.max(0, prev - 4));
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      setPosition((prev) => Math.min(100, prev + 4));
    } else if (event.key === 'Home') {
      event.preventDefault();
      setPosition(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      setPosition(100);
    }
  }

  return (
    <div
      ref={containerRef}
      role="slider"
      tabIndex={0}
      aria-label="Compare Amanda with and without the reverse bear trap"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(position)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={handleKeyDown}
      className={`relative aspect-[3/2] w-full cursor-ew-resize touch-none overflow-hidden bg-black select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9c389] ${className}`}
    >
      {/* Right / base layer (Amanda without bear trap) */}
      <img
        src={afterSrc}
        alt={afterAlt}
        draggable={false}
        className={`pointer-events-none block h-full w-full object-cover select-none ${afterClassName}`}
      />

      {/* Left / clipped overlay layer (Amanda with bear trap) */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <img
          src={beforeSrc}
          alt={beforeAlt}
          draggable={false}
          className={`block h-full w-full object-cover select-none ${beforeClassName}`}
        />
      </div>

      {/* Subtle corner labels */}
      {beforeLabel && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3 left-3 rounded-xs bg-black/70 px-2 py-0.5 font-mono text-[10px] tracking-widest text-[#e9c389] uppercase transition-opacity"
          style={{ opacity: position > 18 ? 0.9 : 0 }}
        >
          {beforeLabel}
        </span>
      )}
      {afterLabel && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3 right-3 rounded-xs bg-black/70 px-2 py-0.5 font-mono text-[10px] tracking-widest text-[#f2eadc] uppercase transition-opacity"
          style={{ opacity: position < 82 ? 0.9 : 0 }}
        >
          {afterLabel}
        </span>
      )}

      {/* Vertical divider line & draggable handle */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 z-10 w-[2px] -translate-x-1/2 bg-[#e9c389]/90 shadow-[0_0_10px_rgba(0,0,0,0.85)]"
        style={{ left: `${position}%` }}
      >
        <div
          className={`absolute top-1/2 left-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#e9c389] bg-[#14120d]/90 text-[#e9c389] shadow-[0_2px_12px_rgba(0,0,0,0.8)] transition-transform ${
            dragging ? 'scale-110' : ''
          }`}
        >
          <ChevronsLeftRight size={16} />
        </div>
      </div>
    </div>
  );
}
