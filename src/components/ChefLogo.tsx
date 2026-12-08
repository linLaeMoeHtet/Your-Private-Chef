import React from 'react';

interface ChefLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'minimal-dark' | 'minimal-light';
}

/**
 * Minimalist culinary emblem for "Your Private Chef" — Ivory Edition
 * Deep Espresso (#2C2621), Warm Ivory (#FFFFF0), and Champagne Camel (#C19A6B).
 */
export const ChefLogo: React.FC<ChefLogoProps> = ({
  className = '',
  size = 'md',
  variant = 'minimal-dark',
}) => {
  const sizeClasses = {
    sm: 'w-8 h-8 rounded-md',
    md: 'w-9 h-9 sm:w-10 sm:h-10 rounded-lg',
    lg: 'w-11 h-11 sm:w-12 sm:h-12 rounded-lg',
  };

  const iconSizes = {
    sm: 18,
    md: 21,
    lg: 25,
  };

  const isDark = variant === 'minimal-dark';

  return (
    <div
      className={`relative flex items-center justify-center shrink-0 transition-all duration-200 select-none ${
        sizeClasses[size]
      } ${
        isDark
          ? 'bg-[#2C2621] text-[#FFFFF0] border border-[#2C2621]'
          : 'bg-[#FFFFF0] text-[#2C2621] border border-[#2C2621]/15'
      } ${className}`}
      aria-label="Your Private Chef Logo"
    >
      <svg
        width={iconSizes[size]}
        height={iconSizes[size]}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="transition-transform group-hover:scale-105 duration-200"
      >
        {/* Subtle Champagne Camel crest dot */}
        <circle cx="12" cy="3.5" r="1.2" fill="#C19A6B" />

        {/* Minimalist Chef Toque Poufs */}
        <path
          d="M7.5 10.5C6.11929 10.5 5 9.38071 5 8C5 6.72147 5.95513 5.66632 7.20078 5.51867C7.45899 3.82194 8.92209 2.5 10.7 2.5C11.5839 2.5 12.3924 2.87116 12.9697 3.46973C13.547 2.87116 14.3555 2.5 15.2394 2.5C17.0173 2.5 18.4804 3.82194 18.7386 5.51867C19.9843 5.66632 20.9394 6.72147 20.9394 8C20.9394 9.38071 19.8201 10.5 18.4394 10.5"
          stroke={isDark ? '#FFFFF0' : '#2C2621'}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Toque lower gathering lines */}
        <path
          d="M7 10.5V14.5C7 14.7761 7.22386 15 7.5 15H16.5C16.7761 15 17 14.7761 17 14.5V10.5"
          stroke={isDark ? '#FFFFF0' : '#2C2621'}
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Headband ribbon in Champagne Camel (#C19A6B) */}
        <rect
          x="6.5"
          y="15"
          width="11"
          height="2.4"
          rx="0.6"
          fill="#C19A6B"
        />

        {/* Plate Horizon Line */}
        <path
          d="M3.5 20.5H20.5"
          stroke={isDark ? '#C19A6B' : '#2C2621'}
          strokeOpacity={isDark ? '0.7' : '0.45'}
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Delicate pleat lines */}
        <path
          d="M10 12.5V13.5M14 12.5V13.5"
          stroke={isDark ? '#FFFFF0' : '#2C2621'}
          strokeOpacity="0.65"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};
