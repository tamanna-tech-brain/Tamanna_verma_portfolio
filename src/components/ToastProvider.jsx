import { useCallback, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { ToastContext } from '../hooks/useToast';

const TOAST_STYLES = {
  success: {
    icon: CheckCircle2,
    accent: 'text-emerald-500 dark:text-emerald-400',
    border: 'border-emerald-500/30',
  },
  info: {
    icon: Info,
    accent: 'text-sky-600 dark:text-sky-400',
    border: 'border-sky-500/30',
  },
  warning: {
    icon: AlertCircle,
    accent: 'text-amber-600 dark:text-amber-400',
    border: 'border-amber-500/30',
  },
  error: {
    icon: AlertCircle,
    accent: 'text-rose-600 dark:text-rose-400',
    border: 'border-rose-500/30',
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const idCounter = useRef(0);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    ({ title, description = '', type = 'info', duration = 4200 }) => {
      idCounter.current += 1;
      const id = `toast-${idCounter.current}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, type }]);

      if (duration > 0) {
        window.setTimeout(() => {
          dismissToast(id);
        }, duration);
      }
      return id;
    },
    [dismissToast]
  );

  const value = useMemo(
    () => ({ showToast, dismissToast }),
    [showToast, dismissToast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed bottom-20 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2 sm:bottom-6 sm:right-6"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => {
            const meta = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
            const Icon = meta.icon;
            return (
              <motion.div
                key={toast.id}
                role="status"
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.2 }}
                className={`pointer-events-auto flex items-start gap-3 rounded-xl border ${meta.border} bg-white/95 p-3.5 text-slate-900 shadow-lg backdrop-blur-md dark:bg-slate-900/95 dark:text-slate-100`}
              >
                <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${meta.accent}`} aria-hidden="true" />
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-semibold leading-snug">{toast.title}</p>
                  {toast.description ? (
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {toast.description}
                    </p>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  aria-label="Dismiss notification"
                  className="rounded-md p-1 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
