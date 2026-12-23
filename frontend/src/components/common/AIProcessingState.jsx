import { motion } from 'framer-motion';
import { CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { EDITORIAL_EASE } from './MotionPrimitives';
import { cn } from '../../utils/cn';

const TONE_MAP = {
  terracotta: {
    container: 'border-[#E5D5BE] bg-gradient-to-br from-[#FFFFFF] via-[#FBF6EE] to-[#F4E6DC]',
    badge: 'bg-[#B8502C] text-white shadow-[0_14px_30px_-10px_rgba(184,80,44,0.5)]',
    ring: 'border-[#B8502C]/40',
    label: 'text-[#B8502C]',
    track: 'bg-[#EAE0D2]',
    bar: 'from-[#B8502C] via-[#C96B3B] to-[#B88B4A]',
    activeItem: 'border-[#EBCAB9] bg-white text-[#1E1A16] shadow-sm',
    doneItem: 'border-[#DCE8E2] bg-[#F2F7F5] text-[#1F3B34]',
    spinner: 'text-[#B8502C]',
  },
  forest: {
    container: 'border-[#CADBD4] bg-gradient-to-br from-[#FFFFFF] via-[#F7FBF9] to-[#EAF2EE]',
    badge: 'bg-[#1F3B34] text-white shadow-[0_14px_30px_-10px_rgba(31,59,52,0.5)]',
    ring: 'border-[#1F3B34]/40',
    label: 'text-[#1F3B34]',
    track: 'bg-[#DCE7E2]',
    bar: 'from-[#1F3B34] via-[#2F5B50] to-[#B88B4A]',
    activeItem: 'border-[#B88B4A]/50 bg-white text-[#1E1A16] shadow-sm',
    doneItem: 'border-[#CADBD4] bg-white/90 text-[#1F3B34]',
    spinner: 'text-[#B8502C]',
  },
  zari: {
    container: 'border-[#E7D6B6] bg-gradient-to-br from-[#FFFFFF] via-[#FCF9F1] to-[#F4EBD9]',
    badge: 'bg-[#A67B3E] text-white shadow-[0_14px_30px_-10px_rgba(166,123,62,0.5)]',
    ring: 'border-[#A67B3E]/40',
    label: 'text-[#7D5B26]',
    track: 'bg-[#EAE0CE]',
    bar: 'from-[#A67B3E] via-[#B8502C] to-[#1F3B34]',
    activeItem: 'border-[#E7D6B6] bg-white text-[#1E1A16] shadow-sm',
    doneItem: 'border-[#DCE8E2] bg-[#F2F7F5] text-[#1F3B34]',
    spinner: 'text-[#A67B3E]',
  },
};

/**
 * Unified AI processing experience shared across:
 * - AI Image Studio
 * - AI Auto-Cataloger
 * - Smart Pricing Assistant
 */
export function AIProcessingState({
  title,
  description,
  stages = [],
  progress = 0,
  stageIndex = 0,
  tone = 'terracotta',
  icon: Icon = Sparkles,
  previewImage,
  previewAlt = 'Processing preview',
}) {
  const theme = TONE_MAP[tone] || TONE_MAP.terracotta;
  const currentStage = stages[Math.min(stageIndex, Math.max(stages.length - 1, 0))] || '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.32, ease: EDITORIAL_EASE }}
      aria-live="polite"
      className={cn(
        'flex min-h-[420px] flex-col items-center justify-center rounded-[26px] border p-6 text-center shadow-[0_20px_50px_-24px_rgba(30,26,22,0.16)] sm:p-10',
        theme.container
      )}
    >
      {previewImage ? (
        <div className="relative mb-6 h-28 w-28 overflow-hidden rounded-[22px] border-2 border-white shadow-[0_18px_40px_-14px_rgba(30,26,22,0.28)]">
          <img src={previewImage} alt={previewAlt} className="h-full w-full object-cover" />
          <motion.div
            aria-hidden="true"
            animate={{ y: ['-100%', '120%'] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-transparent via-white/55 to-transparent"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-[#1E1A16]/18">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/92 text-[#B8502C] shadow-sm">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
        </div>
      ) : (
        <div
          className={cn(
            'relative mb-5 flex h-16 w-16 items-center justify-center rounded-2xl',
            theme.badge
          )}
        >
          <Icon className="h-7 w-7" aria-hidden="true" />
          <motion.span
            aria-hidden="true"
            animate={{ scale: [1, 1.32, 1], opacity: [0.45, 0, 0.45] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className={cn('absolute inset-0 rounded-2xl border-2', theme.ring)}
          />
        </div>
      )}

      <h3 className="font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16]">
        {title}
      </h3>
      {description && (
        <p className="mt-1.5 max-w-md text-sm text-[#52493F]">{description}</p>
      )}

      {/* Progress Bar */}
      <div className="mt-6 w-full max-w-md">
        <div className="mb-2 flex items-center justify-between text-xs font-semibold">
          <span className={theme.label}>{currentStage}</span>
          <span className="text-[#1E1A16]">{Math.round(progress)}%</span>
        </div>
        <div className={cn('h-2.5 w-full overflow-hidden rounded-full', theme.track)}>
          <motion.div
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
            className={cn('h-full rounded-full bg-gradient-to-r', theme.bar)}
          />
        </div>
      </div>

      {/* Processing Stages */}
      {stages.length > 0 && (
        <ul className="mt-6 grid w-full max-w-md gap-2 text-left">
          {stages.map((stage, idx) => {
            const isDone = idx < stageIndex;
            const isActive = idx === stageIndex;

            return (
              <li
                key={stage}
                className={cn(
                  'flex items-center gap-2.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors',
                  isDone && theme.doneItem,
                  isActive && theme.activeItem,
                  !isDone && !isActive && 'border-transparent text-[#8F8578]'
                )}
              >
                {isDone ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1F3B34]" aria-hidden="true" />
                ) : isActive ? (
                  <Loader2 className={cn('h-4 w-4 shrink-0 animate-spin', theme.spinner)} aria-hidden="true" />
                ) : (
                  <span
                    className="h-3.5 w-3.5 shrink-0 rounded-full border border-[#D7CCB9]"
                    aria-hidden="true"
                  />
                )}
                <span>{stage}</span>
              </li>
            );
          })}
        </ul>
      )}
    </motion.div>
  );
}
