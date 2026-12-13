import type { LucideIcon } from 'lucide-react';

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center border border-sand-200 bg-white">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-sand-100 text-navy-900">
        <Icon size={24} strokeWidth={1.5} />
      </div>
      <h3 className="font-serif text-2xl text-navy-900 mb-2">{title}</h3>
      {description && <p className="text-sand-600 max-w-md text-[15px] leading-relaxed mb-6">{description}</p>}
      {action}
    </div>
  );
}
