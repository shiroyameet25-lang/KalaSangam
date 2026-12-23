import { motion } from 'framer-motion';
import { BadgeCheck, Scissors, Sparkles, SunMedium } from 'lucide-react';
import { ENHANCEMENT_OPTIONS } from '../../data/dummyData';
import { cn } from '../../utils/cn';

const ICON_MAP = {
  Scissors,
  SunMedium,
  Sparkles,
  BadgeCheck,
};

/**
 * Accessible animated AI enhancement toggles card.
 */
export function EnhancementOptions({ values, onToggle, disabled }) {
  return (
    <section className="rounded-[24px] border border-[#E8E0D4] bg-white p-5 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_14px_34px_-22px_rgba(30,26,22,0.12)]">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B8502C]">
            One-Tap Polish
          </p>
          <h2 className="mt-0.5 font-display text-xl font-medium text-[#1E1A16]">
            AI Enhancements
          </h2>
        </div>
      </div>

      <div className="space-y-2.5">
        {ENHANCEMENT_OPTIONS.map((option) => {
          const Icon = ICON_MAP[option.icon] || Sparkles;
          const active = Boolean(values[option.id]);

          return (
            <button
              key={option.id}
              type="button"
              role="switch"
              aria-checked={active}
              disabled={disabled}
              onClick={() => onToggle(option.id)}
              className={cn(
                'flex w-full items-start gap-3 rounded-2xl border p-3 text-left transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed',
                active
                  ? 'border-[#EBCAB9] bg-[#FCF4F0]'
                  : 'border-[#EFE7DB] bg-[#FAF7F2]/60 hover:border-[#D7CCB9] hover:bg-white'
              )}
            >
              <span
                className={cn(
                  'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors',
                  active
                    ? 'bg-[#B8502C] text-white'
                    : 'border border-[#E8E0D4] bg-white text-[#52493F]'
                )}
              >
                <Icon className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
              </span>

              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-semibold leading-tight text-[#1E1A16]">
                  {option.title}
                </p>
                <p className="mt-1 text-[11.5px] leading-snug text-[#7A6F62]">
                  {option.description}
                </p>
              </div>

              {/* Animated Switch Track */}
              <span
                aria-hidden="true"
                className={cn(
                  'mt-1 flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200',
                  active ? 'bg-[#B8502C]' : 'bg-[#D7CCB9]'
                )}
              >
                <motion.span
                  layout
                  transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                  className={cn(
                    'h-4 w-4 rounded-full bg-white shadow-sm',
                    active ? 'ml-auto' : 'ml-0'
                  )}
                />
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
