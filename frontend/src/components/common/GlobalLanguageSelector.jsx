import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, Languages } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { cn } from '../../utils/cn';

/**
 * Compact, accessible, keyboard-friendly global UI language switcher.
 * Switches immediately between English, ગુજરાતી, and हिन्दी without reload.
 */
export function GlobalLanguageSelector({ inverted = false, compact = false, className }) {
  const { language, setLanguage, availableLanguages, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  const active =
    availableLanguages.find((l) => l.code === language) || availableLanguages[0];

  useEffect(() => {
    const onOutside = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <div ref={rootRef} className={cn('relative inline-block', className)}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t('common.language')}: ${active.label}`}
        className={cn(
          'inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-xs font-semibold transition-all cursor-pointer',
          inverted
            ? 'border-[#FAF7F2]/28 bg-[#17120E]/42 text-[#FAF7F2] backdrop-blur-sm hover:border-[#DFB97E] hover:bg-[#FAF7F2]/14'
            : 'border-[#E2D8C7] bg-white text-[#1E1A16] hover:border-[#B8502C]/55'
        )}
      >
        <Languages className="h-3.5 w-3.5 shrink-0 opacity-85" aria-hidden="true" />
        <span>{compact ? active.short : active.native}</span>
        <ChevronDown
          className={cn(
            'h-3.5 w-3.5 shrink-0 opacity-70 transition-transform duration-200',
            open && 'rotate-180'
          )}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            aria-label={t('common.language')}
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 z-50 mt-2 w-44 overflow-hidden rounded-2xl border border-[#E5DCCD] bg-white p-1.5 text-[#1E1A16] shadow-[0_20px_50px_-16px_rgba(30,26,22,0.24)]"
          >
            <li className="px-3 pb-1 pt-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
              {t('common.language')}
            </li>
            {availableLanguages.map((lang) => {
              const isSelected = lang.code === language;
              return (
                <li key={lang.code} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onClick={() => {
                      setLanguage(lang.code);
                      setOpen(false);
                    }}
                    className={cn(
                      'flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition cursor-pointer',
                      isSelected
                        ? 'bg-[#FCF4F0] font-semibold text-[#963E1F]'
                        : 'text-[#52493F] hover:bg-[#FAF7F2] hover:text-[#1E1A16]'
                    )}
                  >
                    <span className="flex flex-col leading-tight">
                      <span>{lang.native}</span>
                      {lang.native !== lang.label && (
                        <span className="text-[10.5px] font-normal text-[#7A6F62]">
                          {lang.label}
                        </span>
                      )}
                    </span>
                    {isSelected && (
                      <Check className="h-4 w-4 shrink-0 text-[#B8502C]" strokeWidth={2.5} aria-hidden="true" />
                    )}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
