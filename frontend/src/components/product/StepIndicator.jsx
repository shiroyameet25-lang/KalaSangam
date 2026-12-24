import { motion } from 'framer-motion';
import { Check, Lock } from 'lucide-react';
import { cn } from '../../utils/cn';
import { EDITORIAL_EASE } from '../common/MotionPrimitives';

/**
 * Reusable animated multi-step progress indicator supporting progressive unlocking.
 * Completed steps show a checkmark, current step is highlighted, and future locked
 * steps remain inactive until earlier steps are completed.
 */
export function StepIndicator({
  steps,
  currentStep,
  maxUnlockedStep = steps.length,
  completedSteps = [],
  onStepSelect,
}) {
  const completedSet = new Set(completedSteps);
  const progressPercent = ((currentStep - 1) / Math.max(steps.length - 1, 1)) * 100;

  return (
    <div
      aria-label="Product creation progress"
      className="rounded-[22px] border border-[#E8E0D4] bg-white px-3 py-4 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_12px_28px_-20px_rgba(30,26,22,0.1)] sm:px-6 sm:py-5"
    >
      <div className="relative">
        {/* Track line */}
        <div
          aria-hidden="true"
          className="absolute left-6 right-6 top-5 h-[2px] rounded-full bg-[#EFE7DB]"
        >
          <motion.div
            initial={false}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
            className="h-full rounded-full bg-gradient-to-r from-[#B8502C] to-[#B88B4A]"
          />
        </div>

        <ol
          className="relative grid gap-1 sm:gap-2"
          style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
        >
          {steps.map((step) => {
            const isCompleted = completedSet.has(step.id) || step.id < currentStep;
            const isActive = step.id === currentStep;
            const isLocked = step.id > maxUnlockedStep;
            const isClickable = Boolean(onStepSelect) && !isLocked;

            return (
              <li key={step.id} className="flex flex-col items-center text-center">
                <button
                  type="button"
                  disabled={!isClickable}
                  onClick={() => isClickable && onStepSelect(step.id)}
                  aria-current={isActive ? 'step' : undefined}
                  aria-disabled={isLocked || undefined}
                  title={isLocked ? 'Complete previous steps to unlock' : step.label}
                  className={cn(
                    'group flex flex-col items-center focus-visible:outline-offset-4',
                    isClickable ? 'cursor-pointer' : 'cursor-not-allowed opacity-75'
                  )}
                >
                  <span
                    className={cn(
                      'relative flex h-10 w-10 items-center justify-center rounded-full border text-xs font-semibold transition-all duration-300 sm:text-sm',
                      isActive &&
                        'border-[#B8502C] bg-[#B8502C] text-white shadow-[0_8px_20px_-6px_rgba(184,80,44,0.55)] ring-4 ring-[#F7E6DE]',
                      isCompleted &&
                        !isActive &&
                        'border-[#1F3B34] bg-[#1F3B34] text-white',
                      !isActive &&
                        !isCompleted &&
                        !isLocked &&
                        'border-[#C8B9A3] bg-white text-[#52493F] group-hover:border-[#B8502C]',
                      isLocked &&
                        'border-[#E6DDD0] bg-[#FAF7F2] text-[#A79B8A]'
                    )}
                  >
                    {isCompleted && !isActive ? (
                      <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
                    ) : isLocked ? (
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      step.code || step.id
                    )}
                  </span>

                  <span
                    className={cn(
                      'mt-2.5 hidden text-xs font-semibold sm:block sm:text-[12.5px]',
                      isActive
                        ? 'text-[#1E1A16]'
                        : isCompleted
                          ? 'text-[#1F3B34]'
                          : isLocked
                            ? 'text-[#A79B8A]'
                            : 'text-[#52493F]'
                    )}
                  >
                    {step.label}
                  </span>
                  <span
                    className={cn(
                      'mt-2 text-[10.5px] font-semibold leading-tight sm:hidden',
                      isActive
                        ? 'text-[#1E1A16]'
                        : isCompleted
                          ? 'text-[#1F3B34]'
                          : isLocked
                            ? 'text-[#A79B8A]'
                            : 'text-[#52493F]'
                    )}
                  >
                    {step.short || step.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
