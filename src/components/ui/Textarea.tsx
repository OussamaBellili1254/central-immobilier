import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/format';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, hint, error, className, id, ...props }, ref) => {
    const inputId = id || props.name;
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="input-label">
            {label}
            {props.required && <span className="text-[#B83D2E] ml-0.5">*</span>}
          </label>
        )}
        <textarea
          ref={ref}
          id={inputId}
          className={cn('input-field', error && 'border-[#D8897F] focus:border-[#B83D2E]', className)}
          {...props}
        />
        {error && <p className="input-error">{error}</p>}
        {!error && hint && <p className="input-hint">{hint}</p>}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
