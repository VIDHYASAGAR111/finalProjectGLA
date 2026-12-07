import React from 'react';
import glaLogoWhite from '../../assets/images/gla_logo.png';
import glaLogoGreen from '../../assets/images/gla_green_logo.png';

export default function GlaLogo({ variant = 'navbar', className = '', alt = 'GLA Online University - Accredited A+ by NAAC - #GharSeGlobal', showSlogan = false, isYellowBg = false }) {
  // Use green version for light backgrounds or yellow background
  const isGreenVariant = variant === 'green' || variant === 'light' || isYellowBg;
  const logoSrc = isGreenVariant ? glaLogoGreen : glaLogoWhite;

  let sizeClasses = 'h-10 sm:h-12 w-auto';
  if (variant === 'compact') {
    sizeClasses = 'h-8 sm:h-9 w-auto';
  } else if (variant === 'footer') {
    sizeClasses = 'h-11 sm:h-13 w-auto';
  } else if (variant === 'navbar') {
    sizeClasses = 'h-9 xs:h-10 sm:h-11 md:h-12 lg:h-[50px] w-auto max-w-[155px] xs:max-w-[190px] sm:max-w-[240px]';
  }

  return (
    <div className={`inline-flex flex-col items-start select-none ${className}`}>
      <img
        src={logoSrc}
        alt={alt}
        width={240}
        height={60}
        className={`${sizeClasses} object-contain object-left transition-opacity duration-200`}
        loading="eager"
        decoding="async"
        fetchPriority="high"
      />
      {showSlogan && (
        <span className="font-serif italic font-bold tracking-tight text-gray-900 text-[18px] sm:text-[20px] md:text-[22px] leading-tight select-none mt-0.5">
          #GharSeGlobal
        </span>
      )}
    </div>
  );
}

