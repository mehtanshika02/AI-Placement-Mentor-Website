import { TextareaHTMLAttributes, forwardRef } from 'react';

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className = '', ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={`
          w-full px-4 py-3 rounded-xl glass border border-border
          text-text placeholder:text-text-muted
          focus:outline-none focus:border-neon-primary/50 focus:glow-blue-soft
          transition-all duration-300 resize-none
          ${className}
        `}
        {...props}
      />
    );
  }
);

Textarea.displayName = 'Textarea';