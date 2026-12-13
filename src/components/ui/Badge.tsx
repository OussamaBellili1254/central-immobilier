import { cn } from '@/lib/format';

type Variant = 'navy' | 'sand' | 'success' | 'danger' | 'warning' | 'outline' | 'gold';

const variants: Record<Variant, string> = {
  navy: 'bg-navy-900 text-white',
  sand: 'bg-sand-100 text-navy-900',
  success: 'bg-[#E8F5EE] text-[#1E6B43]',
  danger: 'bg-[#FBEAE8] text-[#B83D2E]',
  warning: 'bg-[#FBF3E3] text-[#A86500]',
  outline: 'bg-transparent text-navy-900 border border-sand-300',
  gold: 'bg-[#F7F2EA] text-[#8A6A3D]',
};

export function Badge({
  children,
  variant = 'sand',
  className,
}: {
  children: React.ReactNode;
  variant?: Variant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-[2px] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em]',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
