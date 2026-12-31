interface QuickCoverLogoProps {
  size?: 'sm' | 'md' | 'lg';
  decorative?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { px: 32, cls: 'h-8 w-8' },
  md: { px: 36, cls: 'h-9 w-9' },
  lg: { px: 44, cls: 'h-11 w-11' },
} as const;

/**
 * Background-free QuickCover shield-Q brand mark rendered from the cropped
 * transparent PNG asset (`/logo.png`).
 */
export function QuickCoverLogo({
  size = 'md',
  decorative = true,
  className = '',
}: QuickCoverLogoProps) {
  const { px, cls } = SIZE_MAP[size];
  return (
    <img
      src="/logo.png"
      alt={decorative ? '' : 'QuickCover Insurance'}
      aria-hidden={decorative || undefined}
      width={px}
      height={px}
      decoding="async"
      className={`${cls} shrink-0 object-contain select-none ${className}`.trim()}
    />
  );
}
