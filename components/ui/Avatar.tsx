'use client';

import { HTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  src?: string;
  emoji?: string;
  name?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  color?: string;
}

export const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  ({ className, src, emoji, name, size = 'md', color, style, ...props }, ref) => {
    const sizes = {
      sm: 'w-8 h-8 text-sm',
      md: 'w-10 h-10 text-lg',
      lg: 'w-12 h-12 text-xl',
      xl: 'w-16 h-16 text-2xl',
    };

    // Generate initials from name
    const initials = name
      ? name
          .split(' ')
          .map((n) => n[0])
          .join('')
          .toUpperCase()
          .slice(0, 2)
      : '';

    return (
      <div
        ref={ref}
        className={cn(
          'rounded-full flex items-center justify-center flex-shrink-0 font-medium overflow-hidden',
          sizes[size],
          !src && !emoji && 'bg-gradient-to-br from-primary-400 to-pink-500 text-white',
          className
        )}
        style={{
          backgroundColor: color && !src ? color : undefined,
          ...style,
        }}
        {...props}
      >
        {src ? (
          <img src={src} alt={name || 'Avatar'} className="w-full h-full object-cover" />
        ) : emoji ? (
          <span>{emoji}</span>
        ) : (
          <span>{initials}</span>
        )}
      </div>
    );
  }
);

Avatar.displayName = 'Avatar';

// Avatar Group
interface AvatarGroupProps extends HTMLAttributes<HTMLDivElement> {
  avatars: { src?: string; emoji?: string; name?: string; color?: string }[];
  max?: number;
  size?: 'sm' | 'md' | 'lg';
}

export const AvatarGroup = forwardRef<HTMLDivElement, AvatarGroupProps>(
  ({ className, avatars, max = 4, size = 'md', ...props }, ref) => {
    const displayed = avatars.slice(0, max);
    const remaining = avatars.length - max;

    return (
      <div ref={ref} className={cn('flex -space-x-2', className)} {...props}>
        {displayed.map((avatar, i) => (
          <Avatar
            key={i}
            {...avatar}
            size={size}
            className="ring-2 ring-[var(--surface-primary)]"
          />
        ))}
        {remaining > 0 && (
          <div
            className={cn(
              'rounded-full flex items-center justify-center font-medium',
              'bg-[var(--surface-secondary)] text-[var(--text-secondary)]',
              'ring-2 ring-[var(--surface-primary)]',
              size === 'sm' && 'w-8 h-8 text-xs',
              size === 'md' && 'w-10 h-10 text-sm',
              size === 'lg' && 'w-12 h-12 text-base'
            )}
          >
            +{remaining}
          </div>
        )}
      </div>
    );
  }
);

AvatarGroup.displayName = 'AvatarGroup';

