import React, { useState } from 'react';
import { ImageOff } from 'lucide-react';

/**
 * Renders an image with a clean local "Image unavailable" fallback if loading fails.
 */
export default function SafeImage({
  src,
  alt,
  className = '',
  fallbackClassName = '',
  isLight = false,
  ...imgProps
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt ? `${alt} — Image unavailable` : 'Image unavailable'}
        className={`flex flex-col items-center justify-center gap-1.5 text-center px-2 ${
          isLight
            ? 'bg-[#E8DFC8] text-[#5b5044]'
            : 'bg-[#12100e] text-[#8c7e6a]'
        } ${fallbackClassName || className}`}
      >
        <ImageOff className="h-5 w-5 opacity-60" aria-hidden="true" />
        <span className="font-mono-saw text-[10px] font-bold tracking-wider uppercase">
          Image unavailable
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={className}
      {...imgProps}
    />
  );
}
