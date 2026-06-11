import React from 'react';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
}

export function Textarea({ error, className = '', ...props }: TextareaProps) {
  return (
    <div className="w-full">
      <textarea
        className={`
          w-full px-4 py-3 bg-white border rounded-sm text-sm text-neutral-900 placeholder:text-neutral-400
          focus:outline-none focus:ring-1 transition-colors resize-vertical min-h-[100px]
          ${error
            ? 'border-error-500 focus:border-error-500 focus:ring-error-500'
            : 'border-neutral-300 focus:border-primary-950 focus:ring-primary-950'
          }
          ${className}
        `}
        {...props}
      />
      {error && <p className="mt-1 text-sm text-error-500">{error}</p>}
    </div>
  );
}
