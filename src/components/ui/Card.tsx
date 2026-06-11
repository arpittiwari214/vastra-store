import React from 'react';

interface CardProps {
  children: React.ReactNode;
  variant?: 'default' | 'elevated' | 'outlined';
  className?: string;
}

const variantStyles = {
  default: 'bg-white rounded-sm',
  elevated: 'bg-white rounded-sm shadow-[var(--shadow-elegant)]',
  outlined: 'bg-white rounded-sm border border-neutral-200',
};

export function Card({ children, variant = 'default', className = '' }: CardProps) {
  return (
    <div className={`${variantStyles[variant]} ${className}`}>
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`px-6 py-4 border-b border-neutral-100 ${className}`}>{children}</div>;
}

export function CardContent({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`px-6 py-4 ${className}`}>{children}</div>;
}

export function CardFooter({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`px-6 py-4 border-t border-neutral-100 ${className}`}>{children}</div>;
}
