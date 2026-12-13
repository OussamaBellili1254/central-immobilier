import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/format';
import { Spinner } from './Spinner';

type Variant = 'primary' | 'outline' | 'light' | 'ghost-light' | 'danger' | 'ghost';
type Size = 'md' | 'sm';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  fullWidth?: boolean;
}

const variantClasses: Record<Variant, string> = {
  primary: 'btn-primary',
  outline: 'btn-outline',
  light: 'btn-light',
  'ghost-light': 'btn-ghost-light',
  danger:
    'inline-flex items-center justify-center gap-2.5 px-7 py-[0.95rem] bg-[#B83D2E] text-white text-[0.8125rem] font-semibold tracking-[0.06em] uppercase border border-[#B83D2E] rounded-[2px] cursor-pointer transition-all duration-200 hover:bg-[#A13529] whitespace-nowrap disabled:opacity-55 disabled:cursor-not-allowed',
  ghost:
    'inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-transparent text-navy-900 text-sm font-medium rounded-[2px] cursor-pointer transition-colors duration-200 hover:bg-sand-100 whitespace-nowrap disabled:opacity-55 disabled:cursor-not-allowed',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', loading, fullWidth, className, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          variantClasses[variant],
          size === 'sm' && 'btn-sm',
          fullWidth && 'w-full',
          className
        )}
        {...props}
      >
        {loading && <Spinner size={16} />}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
