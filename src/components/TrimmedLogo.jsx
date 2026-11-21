import React, { useEffect, useState } from 'react';

// Kırpılmış PNG dataURL önbelleği (sayfa geçişlerinde anında yüklenmesi için)
const trimmedLogoCache = new Map();

/**
 * PNG görselinin kendi içindeki tüm şeffaf boşlukları (transparent padding)
 * HTML5 Canvas ile piksel bazında tarayarak otomatik kırpar (auto-crop).
 * Böylece logo sola sıfır yaslandığında PNG'nin içindeki görünmez boşluk yüzünden içeride kalmaz!
 */
function trimTransparentPixels(img) {
  const canvas = document.createElement('canvas');
  const width = img.naturalWidth || img.width;
  const height = img.naturalHeight || img.height;
  if (!width || !height) return null;

  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0);

  const imageData = ctx.getImageData(0, 0, width, height);
  const { data } = imageData;

  let top = height;
  let left = width;
  let right = 0;
  let bottom = 0;
  let foundPixel = false;

  // Alpha > 12 olan gerçek piksellerin sınır kutusunu (bounding box) bul
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const alpha = data[(y * width + x) * 4 + 3];
      if (alpha > 12) {
        foundPixel = true;
        if (x < left) left = x;
        if (x > right) right = x;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
      }
    }
  }

  if (!foundPixel) return null;

  const trimmedWidth = right - left + 1;
  const trimmedHeight = bottom - top + 1;

  const trimmedCanvas = document.createElement('canvas');
  trimmedCanvas.width = trimmedWidth;
  trimmedCanvas.height = trimmedHeight;
  const trimmedCtx = trimmedCanvas.getContext('2d');

  trimmedCtx.drawImage(
    canvas,
    left,
    top,
    trimmedWidth,
    trimmedHeight,
    0,
    0,
    trimmedWidth,
    trimmedHeight
  );

  return trimmedCanvas.toDataURL('image/png');
}

/**
 * TMDB URL'sini aynı origin'deki proxy URL'sine çevirir (/api/tmdb-image/original/...)
 */
function toProxyImageUrl(url) {
  if (!url) return null;
  const match = url.match(/image\.tmdb\.org\/t\/p\/(original|w500|w300|w185)\/(.+)$/);
  if (match) {
    return `/api/tmdb-image/${match[1]}/${match[2]}`;
  }
  return url;
}

export default function TrimmedLogo({ src, alt, className = '' }) {
  const [trimmedSrc, setTrimmedSrc] = useState(() => trimmedLogoCache.get(src) || null);

  useEffect(() => {
    if (!src) {
      setTrimmedSrc(null);
      return;
    }

    if (trimmedLogoCache.has(src)) {
      setTrimmedSrc(trimmedLogoCache.get(src));
      return;
    }

    let isMounted = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      if (!isMounted) return;
      try {
        const dataUrl = trimTransparentPixels(img);
        if (dataUrl) {
          trimmedLogoCache.set(src, dataUrl);
          setTrimmedSrc(dataUrl);
        } else {
          setTrimmedSrc(src);
        }
      } catch {
        setTrimmedSrc(src);
      }
    };

    img.onerror = () => {
      if (isMounted) {
        setTrimmedSrc(src);
      }
    };

    img.src = toProxyImageUrl(src);

    return () => {
      isMounted = false;
    };
  }, [src]);

  return (
    <img
      src={trimmedSrc || src}
      alt={alt}
      className={`block object-contain object-left ${className}`}
    />
  );
}
