import type { SVGProps } from 'react';

interface BrandLogoMarkProps extends SVGProps<SVGSVGElement> {
  size?: number;
  animateStrokes?: boolean;
  variant?: 'dark' | 'watermark';
}

/**
 * Exclusive transparent architectural logo for Simone Morais | Corretora de Imóveis.
 * Interlocking roofline + stylized "SM" monogram in deep navy-graphite & warm amber-gold.
 * 100% transparent background with zero enclosing box, circle, or card.
 */
export function BrandLogoMark({
  size = 48,
  animateStrokes = false,
  variant = 'dark',
  className = '',
  ...props
}: BrandLogoMarkProps) {
  const height = Math.round((size * 116) / 140);
  const isWatermark = variant === 'watermark';

  const primaryStroke = isWatermark ? '#FFFFFF' : '#141E30';
  const accentStroke = isWatermark ? '#F4C983' : '#C57B27';
  const textPrimary = isWatermark ? '#FFFFFF' : '#141E30';
  const textMuted = isWatermark ? 'rgba(255,255,255,0.92)' : '#526075';

  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 140 116"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Logo Simone Morais Corretora de Imóveis"
      className={`bg-transparent overflow-visible ${className}`}
      {...props}
    >
      {/* Architectural minimalist dual roofline */}
      <path
        d="M28 38 L70 8 L112 38"
        stroke={accentStroke}
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={animateStrokes ? 'logo-stroke' : undefined}
      />
      <path
        d="M42 36 L70 16 L98 36"
        stroke={primaryStroke}
        strokeWidth="1.2"
        strokeOpacity={isWatermark ? 0.85 : 0.45}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={animateStrokes ? 'logo-stroke' : undefined}
      />
      {/* Subtle chimney accent */}
      <path
        d="M92 24 V14 H99 V29"
        stroke={accentStroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={animateStrokes ? 'logo-stroke' : undefined}
      />

      {/* Refined "S" serif-inspired monogram curve */}
      <path
        d="M61 39 C54 35.5 44 38 44 45.5 C44 52 51 53.5 56 55 C61 56.5 64 58.8 64 64 C64 70.5 57.5 73.5 50 72.5 C45.5 71.8 42.5 69.5 40.5 67"
        stroke={primaryStroke}
        strokeWidth="3.2"
        strokeLinecap="round"
        className={animateStrokes ? 'logo-stroke' : undefined}
      />

      {/* Architectural "M" geometric monogram */}
      <path
        d="M71 72 V39 L84.5 58 L98 39 V72"
        stroke={accentStroke}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={animateStrokes ? 'logo-stroke' : undefined}
      />

      {/* Foundation hairline with center diamond */}
      <line
        x1="22"
        y1="80"
        x2="65"
        y2="80"
        stroke={accentStroke}
        strokeWidth="1.1"
        strokeOpacity={isWatermark ? 0.8 : 0.65}
      />
      <polygon points="70,77 73,80 70,83 67,80" fill={accentStroke} />
      <line
        x1="75"
        y1="80"
        x2="118"
        y2="80"
        stroke={accentStroke}
        strokeWidth="1.1"
        strokeOpacity={isWatermark ? 0.8 : 0.65}
      />

      {/* Brand Wordmark */}
      <text
        x="70"
        y="95"
        textAnchor="middle"
        fill={textPrimary}
        style={{
          fontFamily: "'Cormorant Garamond', Georgia, serif",
          fontWeight: 600,
          fontSize: '15.5px',
          letterSpacing: '0.14em',
        }}
      >
        SIMONE MORAIS
      </text>

      {/* Subtitle */}
      <text
        x="70"
        y="105.5"
        textAnchor="middle"
        fill={textMuted}
        style={{
          fontFamily: "'Manrope', -apple-system, BlinkMacSystemFont, sans-serif",
          fontWeight: 500,
          fontSize: '5.8px',
          letterSpacing: '0.2em',
        }}
      >
        CORRETORA DE IMÓVEIS
      </text>

      {/* CRECI */}
      <text
        x="70"
        y="114.5"
        textAnchor="middle"
        fill={accentStroke}
        style={{
          fontFamily: "'Manrope', sans-serif",
          fontWeight: 700,
          fontSize: '5.6px',
          letterSpacing: '0.18em',
        }}
      >
        CRECI 11391-F
      </text>
    </svg>
  );
}

interface PhotoWatermarkProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Exclusive centered transparent watermark using Simone Morais' logo over property photography.
 */
export function PhotoWatermark({ size = 'md', className = '' }: PhotoWatermarkProps) {
  const pixelSize = size === 'sm' ? 76 : size === 'lg' ? 196 : 128;
  const opacityClass = size === 'sm' ? 'opacity-65' : size === 'lg' ? 'opacity-70' : 'opacity-68';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none absolute inset-0 z-10 flex items-center justify-center bg-transparent ${className}`}
    >
      <BrandLogoMark
        variant="watermark"
        size={pixelSize}
        className={`${opacityClass} max-w-[70%] max-h-[68%] h-auto drop-shadow-[0_2px_12px_rgba(15,23,42,0.52)]`}
      />
    </div>
  );
}
