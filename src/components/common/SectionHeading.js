import React from 'react';

export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  center = true,
  theme = 'light', // 'light' or 'dark'
  className = '',
  id
}) {
  const isDark = theme === 'dark';

  return (
    <div className={`mb-10 sm:mb-12 ${center ? 'text-center' : 'text-left'} ${className}`} id={id}>
      {eyebrow && (
        <span className={`inline-block text-xs sm:text-sm font-bold uppercase tracking-wider mb-1.5 sm:mb-2 ${
          isDark ? 'text-[#f5b318]' : 'text-[#024b30]'
        }`}>
          {eyebrow}
        </span>
      )}
      <h2 className={`text-2xl sm:text-3xl lg:text-4xl font-extrabold font-heading tracking-tight ${
        isDark ? 'text-white' : 'text-gray-900'
      }`}>
        {title}
      </h2>
      {subtitle && (
        <p className={`mt-2.5 sm:mt-3 text-sm sm:text-base max-w-3xl leading-relaxed ${center ? 'mx-auto' : ''} ${
          isDark ? 'text-emerald-100/90' : 'text-gray-600'
        }`}>
          {subtitle}
        </p>
      )}
    </div>
  );
}
