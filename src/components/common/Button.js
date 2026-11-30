import React from 'react';

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  onClick,
  href,
  className = '',
  type = 'button',
  id,
  ...props
}) {
  const baseClasses = 'inline-flex items-center justify-center font-semibold transition-colors duration-150 cursor-pointer rounded-md text-center focus:outline-none focus:ring-2 focus:ring-offset-1 select-none';
  
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-2.5 text-sm sm:text-base font-bold',
    xl: 'px-6 py-3 text-base font-bold',
  };

  const variantClasses = {
    primary: 'bg-[#3e7843] text-white hover:bg-[#346638] shadow-2xs focus:ring-[#024b30]',
    secondary: 'bg-[#f5b318] text-gray-950 hover:bg-[#df9e0f] font-bold shadow-2xs focus:ring-[#f5b318]',
    darkGreen: 'bg-[#024b30] text-white hover:bg-[#013824] shadow-2xs focus:ring-[#024b30]',
    outline: 'border border-[#024b30] text-[#024b30] bg-transparent hover:bg-emerald-50 focus:ring-[#024b30]',
    outlineLight: 'border border-white/40 text-white bg-transparent hover:bg-white/10 focus:ring-white',
    white: 'bg-white text-[#024b30] hover:bg-gray-100 shadow-2xs focus:ring-[#024b30]',
    danger: 'bg-[#d32f2f] text-white hover:bg-[#b71c1c] focus:ring-red-500',
  };

  const finalClasses = `${baseClasses} ${sizeClasses[size] || sizeClasses.md} ${variantClasses[variant] || variantClasses.primary} ${className}`;

  if (href) {
    return (
      <a href={href} className={finalClasses} id={id} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} onClick={onClick} className={finalClasses} id={id} {...props}>
      {children}
    </button>
  );
}
