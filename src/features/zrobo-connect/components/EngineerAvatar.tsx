import React, { useState, useEffect } from 'react';

interface EngineerAvatarProps {
  src?: string | null;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  fallbackClassName?: string;
}

const SIZE_CLASSES: Record<NonNullable<EngineerAvatarProps['size']>, string> = {
  xs: 'w-8 h-8 rounded-lg text-xs',
  sm: 'w-9 h-9 rounded-xl text-xs',
  md: 'w-10 h-10 rounded-xl text-xs',
  lg: 'w-12 h-12 rounded-xl text-sm',
  xl: 'w-20 h-20 rounded-2xl text-xl',
};

export function EngineerAvatar({
  src,
  name,
  size = 'md',
  className = '',
  fallbackClassName = 'bg-slate-900 text-white',
}: EngineerAvatarProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  const initials = (name || 'EN').trim().slice(0, 2).toUpperCase();
  const sizeCls = SIZE_CLASSES[size];

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${sizeCls} object-cover object-top shrink-0 bg-slate-100 ring-1 ring-slate-900/[0.08] ${className}`}
      />
    );
  }

  return (
    <div
      className={`${sizeCls} ${fallbackClassName} font-bold flex items-center justify-center uppercase shrink-0 ${className}`}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}
