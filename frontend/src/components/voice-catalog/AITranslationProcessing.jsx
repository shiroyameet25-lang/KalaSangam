import { motion } from 'framer-motion';
import { Check, Loader2, Sparkles } from 'lucide-react';
import { AI_TRANSLATION_STEPS } from '../../data/voiceCatalogData';
import { cn } from '../../utils/cn';

/**
 * Animated simulated AI translation & professionalization progress view.
 */
export function AITranslationProcessing({ activeStep, progress }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.28 }}
      role="status"
      aria-live="polite"
      className="rounded-[24px] border border-[#C9DBD3] bg-gradient-to-br from-[#F4F8F6] via-white to-[#FAF6EE] p-6 sm:p-7"
    >
      <div className="flex items-start gap-3.5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#1F3B34] text-[#DFB97E]">
          <Sparkles className="h-5 w-5 animate-pulse" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-xl font-medium text-[#1E1A16] sm:text-[22px]">
            KalaSangam AI is understanding your craft...
          </h3>
          <p className="mt-1 text-xs text-[#52493F]">
            Converting your spoken words into marketplace-ready English copy (demo simulation).
          </p>
        </div>
        <span className="font-mono text-sm font-semibold text-[#1F3B34]">
          {Math.round(progress)}%
        </span>
      </div>

      {/* Smooth progress bar */}
      <div className="mt-5 h-2 overflow-hidden rounded-full bg-[#E2ECE8]">
        <motion.div
          animate={{ width: `${Math.min(100, progress)}%` }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="h-full rounded-full bg-gradient-to-r from-[#1F3B34] via-[#B88B4A] to-[#B8502C]"
        />
      </div>

      {/* 5 Animated Stages */}
      <ul className="mt-5 space-y-2.5">
        {AI_TRANSLATION_STEPS.map((label, idx) => {
          const done = idx < activeStep;
          const current = idx === activeStep;
          return (
            <li
              key={label}
              className={cn(
                'flex items-center gap-3 text-sm transition-colors',
                done
                  ? 'font-medium text-[#1F3B34]'
                  : current
                  ? 'font-semibold text-[#1E1A16]'
                  : 'text-[#8B8071]'
              )}
            >
              <span
                className={cn(
                  'flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs',
                  done
                    ? 'bg-[#1F3B34] text-white'
                    : current
                    ? 'bg-[#F7E6DE] text-[#B8502C]'
                    : 'bg-[#F2ECE1] text-[#A39889]'
                )}
              >
                {done ? (
                  <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                ) : current ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                )}
              </span>
              <span>{label}</span>
            </li>
          );
        })}
      </ul>
    </motion.div>
  );
}
