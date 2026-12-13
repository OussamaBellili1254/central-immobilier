import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { cn } from '@/lib/format';

type ToastType = 'success' | 'error' | 'info';

interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue>({ showToast: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const remove = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => remove(id), 4200);
  }, [remove]);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed top-4 right-4 z-[120] flex w-[min(92vw,380px)] flex-col gap-3 pointer-events-none">
        {toasts.map((t) => {
          const Icon = t.type === 'success' ? CheckCircle2 : t.type === 'error' ? AlertCircle : Info;
          return (
            <div
              key={t.id}
              className={cn(
                'pointer-events-auto flex items-start gap-3 border bg-white px-4 py-3.5 shadow-card animate-[fadeInUp_0.25s_ease]',
                t.type === 'success' && 'border-[#CFE5D8]',
                t.type === 'error' && 'border-[#F0D2CE]',
                t.type === 'info' && 'border-sand-200'
              )}
              role="status"
              aria-live="polite"
            >
              <Icon
                size={18}
                className={cn(
                  'mt-0.5 flex-shrink-0',
                  t.type === 'success' && 'text-[#1E6B43]',
                  t.type === 'error' && 'text-[#B83D2E]',
                  t.type === 'info' && 'text-navy-900'
                )}
              />
              <p className="flex-1 text-sm text-navy-900 leading-relaxed">{t.message}</p>
              <button
                onClick={() => remove(t.id)}
                className="mt-0.5 text-sand-500 hover:text-navy-900 flex-shrink-0"
                aria-label="Fermer"
              >
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
