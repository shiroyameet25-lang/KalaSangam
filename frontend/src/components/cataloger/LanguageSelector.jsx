import { motion } from 'framer-motion';
import { Check, Globe } from 'lucide-react';
import { CATALOGER_LANGUAGES } from '../../data/dummyData';
import { cn } from '../../utils/cn';

/**
 * Prominent selectable language cards supporting 10 Indian & English languages.
 * Does not require English knowledge — Gujarati & Hindi sit prominently first.
 */
export function LanguageSelector({ selectedId, onSelect, compact = false }) {
  const activeLang =
    CATALOGER_LANGUAGES.find((item) => item.id === selectedId) || CATALOGER_LANGUAGES[0];

  return (
    <section
      aria-labelledby="language-selector-heading"
      className={cn(
        'rounded-[24px] border border-[#E8E0D4] bg-white shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_14px_34px_-22px_rgba(30,26,22,0.12)]',
        compact ? 'p-4 sm:p-5' : 'p-5 sm:p-6'
      )}
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B8502C]">
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            Choose Your Language
          </p>
          <h2
            id="language-selector-heading"
            className="mt-1 font-display text-xl font-medium tracking-[-0.02em] text-[#1E1A16] sm:text-[22px]"
          >
            You can describe your product in your own language.
          </h2>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C5D8D0] bg-[#E2ECE8]/80 px-3 py-1 text-xs font-semibold text-[#1F3B34]">
          {activeLang.label} ({activeLang.native})
        </span>
      </div>

      <div
        role="radiogroup"
        aria-label="Choose your preferred language"
        className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5"
      >
        {CATALOGER_LANGUAGES.map((lang) => {
          const isSelected = lang.id === selectedId;

          return (
            <motion.button
              key={lang.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              whileTap={{ scale: 0.97 }}
              onClick={() => onSelect(lang.id)}
              className={cn(
                'relative flex min-h-[64px] flex-col items-start justify-between rounded-2xl border px-3 py-2.5 text-left transition-all duration-200 cursor-pointer',
                isSelected
                  ? 'border-[#B8502C] bg-[#FCF4F0] shadow-[0_10px_24px_-14px_rgba(184,80,44,0.4)]'
                  : 'border-[#EFE7DB] bg-[#FAF7F2]/70 hover:border-[#D7CCB9] hover:bg-white'
              )}
            >
              <div className="flex w-full items-center justify-between gap-1">
                <span
                  className={cn(
                    'rounded-md px-1.5 py-0.5 text-[10px] font-bold tracking-[0.06em]',
                    isSelected
                      ? 'bg-[#B8502C] text-white'
                      : 'bg-[#F2ECE1] text-[#7A6F62]'
                  )}
                >
                  {lang.code}
                </span>
                {isSelected && (
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#B8502C] text-white">
                    <Check className="h-2.5 w-2.5" strokeWidth={3} aria-hidden="true" />
                  </span>
                )}
              </div>

              <div className="mt-1.5 min-w-0">
                <p className="truncate text-[13.5px] font-semibold leading-tight text-[#1E1A16]">
                  {lang.native}
                </p>
                <p className="mt-0.5 truncate text-[10.5px] text-[#7A6F62]">
                  {lang.label}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
