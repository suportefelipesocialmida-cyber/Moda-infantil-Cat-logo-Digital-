import React, { useEffect, useState } from 'react';
import type { IllustrationKey } from '../types/catalog';

interface ProductIllustrationProps {
  illustration: IllustrationKey;
  imageUrl?: string;
  colorHex?: string;
  alt?: string;
  className?: string;
}

export function ProductIllustration({
  illustration,
  imageUrl,
  colorHex,
  alt = '',
  className = 'w-full h-full object-contain',
}: ProductIllustrationProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const src = imageUrl?.trim() ? imageUrl.trim() : `/assets/products/${illustration}.png`;

  useEffect(() => {
    setImgFailed(false);
  }, [src]);

  if (!imgFailed) {
    return (
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        onError={() => setImgFailed(true)}
        className={className}
      />
    );
  }

  return (
    <div
      className={`flex items-center justify-center rounded-lg bg-gray-50 text-xs font-medium text-gray-400 ${className}`}
      style={colorHex ? { borderColor: colorHex } : undefined}
      aria-hidden={alt === ''}
    >
      {alt || 'Presente Afeto Kids'}
    </div>
  );
}
