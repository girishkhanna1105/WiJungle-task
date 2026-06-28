import React from 'react';

export default function Avatar({
  src,
  name = 'User',
  size = 'md', // sm, md, lg
  className = ''
}) {
  const getInitials = (n) => {
    return n
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const sizes = {
    sm: 'h-6 w-6 text-[10px]',
    md: 'h-8 w-8 text-xs',
    lg: 'h-10 w-10 text-sm',
  };

  return (
    <div className={`relative shrink-0 select-none ${className}`}>
      {src ? (
        <img
          src={src}
          alt={name}
          className={`${sizes[size]} rounded-full object-cover border border-slate-200/50 shadow-xs`}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = ''; // Force fall back to initials on error
          }}
        />
      ) : (
        <div className={`${sizes[size]} rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center border border-indigo-200/50`}>
          {getInitials(name)}
        </div>
      )}
    </div>
  );
}
