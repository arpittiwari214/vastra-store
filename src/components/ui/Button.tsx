import React from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center transition-all duration-200 ease-in-out font-medium focus:outline-none focus:ring-2 focus:ring-primary-950 focus:ring-offset-2',
          {
            // Variants
            'bg-primary-950 text-white hover:bg-primary-900 rounded-none': variant === 'primary',
            'bg-transparent border border-secondary-500 text-secondary-600 hover:bg-secondary-50 hover:text-secondary-700 rounded-none': variant === 'secondary',
            'bg-transparent text-primary-950 hover:underline hover:text-primary-900 rounded-none': variant === 'ghost',
            
            // Sizes
            'px-4 py-2 text-sm': size === 'sm',
            'px-6 py-3 text-base': size === 'md',
            'px-8 py-4 text-lg': size === 'lg',
          },
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
