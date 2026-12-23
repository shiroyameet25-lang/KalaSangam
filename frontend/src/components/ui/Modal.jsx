import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '../../utils/cn';

/**
 * Accessible animated modal dialog ready for auth, previews, and AI dialogs.
 */
export function Modal({ open, onClose, title, description, children, className }) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#1E1A16]/45 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'relative z-10 w-full max-w-lg rounded-[26px] border border-[#E8E0D4] bg-[#FAF7F2] p-6 sm:p-8 shadow-[0_28px_80px_-20px_rgba(30,26,22,0.35)]',
              className
            )}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                {title && (
                  <h3 className="font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16]">
                    {title}
                  </h3>
                )}
                {description && (
                  <p className="mt-1.5 text-sm leading-relaxed text-[#52493F]">{description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E8E0D4] bg-white text-[#52493F] transition hover:border-[#D7CCB9] hover:text-[#1E1A16] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-6">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
