'use client';

import { useState } from 'react';

export function SafeImage({
  src,
  fallbackSrc,
  alt,
  className,
  loading = 'lazy',
}: {
  src?: string | null;
  fallbackSrc: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
}) {
  const [imageSrc, setImageSrc] = useState(src || fallbackSrc);

  return (
    <img
      src={imageSrc}
      alt={alt}
      loading={loading}
      className={className}
      onError={() => {
        if (imageSrc !== fallbackSrc) setImageSrc(fallbackSrc);
      }}
    />
  );
}
