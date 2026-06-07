import React from 'react';
import { cn } from '@/lib/utils';

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'gold' | 'outline' | 'dark';
  children: React.ReactNode;
}

export function Badge({ className, variant = 'default', children, ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        'inline-flex items-center rounded-sm px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider transition-colors',
        {
          'bg-neutral-100 text-neutral-800': variant === 'default',
          'bg-secondary-100 text-secondary-800': variant === 'gold',
          'border border-neutral-200 text-neutral-800': variant === 'outline',
          'bg-primary-950 text-white': variant === 'dark',
        },
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
