import React from 'react';

interface ChefLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'minimal-dark' | 'minimal-light';
}

/**
 * Minimalist culinary emblem for "Your Private Chef"
 * Features a refined minimalist chef toque with subtle gourmet cloche and warm gold/charcoal accents.
 */
export const ChefLogo: React.FC<ChefLogoProps> = ({
  className = '',
  size = 'md',
  variant = 'minimal-dark',
}) => {
  const sizeClasses = {
    sm: 'w-8 h-8 rounded-xl',
    md: 'w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl',
    lg: 'w-12 h-12 rounded-2xl',
  };

  const iconSizes = {
    sm: 18,
    md: 22,
    lg: 26,
  };

  const isDark = variant === 'minimal-dark';

  return (
    <div
      className={`relative flex items-center justify-center shrink-0 transition-all duration-200 select-none ${
        sizeClasses[size]
      } ${
        isDark
          ? 'bg-stone-900 text-stone-100 shadow-sm border border-stone-800'
          : 'bg-[#faf7f2] text-stone-900 border border-stone-200 shadow-xs'
      } ${className}`}
      aria-label="Your Private Chef Logo"
    >
      {/* Refined Minimalist SVG Icon: Chef Hat + Cloche curve with subtle amber gold accent */}
      <svg
        width={iconSizes[size]}
        height={iconSizes[size]}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="transition-transform group-hover:scale-105 duration-200"
      >
        {/* Subtle accent glow / halo dot for private chef prestige */}
        <circle cx="12" cy="3.5" r="1.2" fill="#d97706" />

        {/* Minimalist Chef Toque Poufs */}
        <path
          d="M7.5 10.5C6.11929 10.5 5 9.38071 5 8C5 6.72147 5.95513 5.66632 7.20078 5.51867C7.45899 3.82194 8.92209 2.5 10.7 2.5C11.5839 2.5 12.3924 2.87116 12.9697 3.46973C13.547 2.87116 14.3555 2.5 15.2394 2.5C17.0173 2.5 18.4804 3.82194 18.7386 5.51867C19.9843 5.66632 20.9394 6.72147 20.9394 8C20.9394 9.38071 19.8201 10.5 18.4394 10.5"
          stroke={isDark ? '#fafaf9' : '#1c1917'}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Toque lower gathering lines */}
        <path
          d="M7 10.5V14.5C7 14.7761 7.22386 15 7.5 15H16.5C16.7761 15 17 14.7761 17 14.5V10.5"
          stroke={isDark ? '#e7e5e4' : '#292524'}
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Minimalist Headband ribbon with subtle gold accent line */}
        <rect
          x="6.5"
          y="15"
          width="11"
          height="2.5"
          rx="1"
          fill="#d97706"
          fillOpacity={isDark ? '0.9' : '0.85'}
        />

        {/* Modern Minimalist Cloche / Plate Horizon Line */}
        <path
          d="M3.5 20.5H20.5"
          stroke={isDark ? '#a8a29e' : '#78716c'}
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Delicate subtle steam or aroma curl */}
        <path
          d="M10 12.5V13.5M14 12.5V13.5"
          stroke={isDark ? '#d6d3d1' : '#44403c'}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};
