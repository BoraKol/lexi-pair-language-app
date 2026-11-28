import { memo } from 'react';

interface BrandIconProps {
  /** Square rendered size in CSS pixels. Defaults to 28. */
  size?: number;
  /** 'tile' renders the dark-emerald squircle app icon; 'mark' renders the transparent green spiral. */
  variant?: 'tile' | 'mark';
  className?: string;
}

export const BrandIcon = memo(function BrandIcon({
  size = 28,
  variant = 'tile',
  className = '',
}: BrandIconProps) {
  const src = variant === 'mark' ? '/logo-mark.svg' : '/favicon.svg';

  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      decoding="async"
      draggable={false}
      className={`shrink-0 select-none ${className}`.trim()}
    />
  );
});
