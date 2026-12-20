import { BrandConfig } from '../types';

interface BrandMarkProps {
  brand: BrandConfig;
  size?: 'sm' | 'md' | 'lg';
}

export function BrandMark({ brand, size = 'md' }: BrandMarkProps) {
  const sizeClass =
    size === 'sm'
      ? 'w-7 h-7 text-[12px]'
      : size === 'lg'
        ? 'w-14 h-14 text-[22px]'
        : 'w-9 h-9 text-[15px]';

  const radiusClass =
    brand.monogramStyle === 'circle'
      ? 'rounded-full'
      : brand.monogramStyle === 'sharp'
        ? 'rounded-md'
        : size === 'lg'
          ? 'rounded-2xl'
          : 'rounded-xl';

  const initial = (brand.appName || 'M').trim().charAt(0).toUpperCase() || 'M';

  if (brand.logoDataUrl) {
    return (
      <div
        className={`${sizeClass} ${radiusClass} overflow-hidden shrink-0 border border-black/10 dark:border-white/10 bg-white dark:bg-[#1C1C1E] flex items-center justify-center`}
      >
        <img
          src={brand.logoDataUrl}
          alt={`Logo de ${brand.appName}`}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`${sizeClass} ${radiusClass} shrink-0 flex items-center justify-center font-display font-semibold text-white tracking-tight shadow-sm`}
      style={{ backgroundColor: brand.accentColor }}
      aria-hidden="true"
    >
      {initial}
    </div>
  );
}
