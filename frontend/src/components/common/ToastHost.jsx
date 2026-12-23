import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export function ToastHost({ toasts, onDismiss }) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-20 right-4 z-[90] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 md:bottom-6 md:right-6"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const isError = toast.type === 'error';
          const isInfo = toast.type === 'info';
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.22 }}
              role={isError ? 'alert' : 'status'}
              className={`pointer-events-auto flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium shadow-[0_18px_40px_-14px_rgba(30,26,22,0.28)] backdrop-blur-md ${
                isError
                  ? 'border-[#EBCAB9] bg-[#FCF4F0]/98 text-[#8A3519]'
                  : isInfo
                  ? 'border-[#DFD5C5] bg-[#FFFFFF]/98 text-[#1E1A16]'
                  : 'border-[#C5D8D0] bg-[#F2F7F4]/98 text-[#1F3B34]'
              }`}
            >
              {isError ? (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              ) : isInfo ? (
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#B8502C]" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span className="flex-1 leading-snug">{toast.message}</span>
              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                aria-label="Dismiss notification"
                className="shrink-0 opacity-60 transition hover:opacity-100 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
