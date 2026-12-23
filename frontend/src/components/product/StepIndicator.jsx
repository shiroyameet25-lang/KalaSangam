import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { cn } from '../../utils/cn';
import { EDITORIAL_EASE } from '../common/MotionPrimitives';

/**
 * Reusable animated multi-step progress indicator.
 * Works cleanly on desktop, tablet, and narrow mobile screens.
 */
export function StepIndicator({ steps, currentStep, onStepSelect }) {
  const progressPercent = ((currentStep - 1) / Math.max(steps.length - 1, 1)) * 100;

  return (
    <div
      aria-label="Product creation progress"
      className="rounded-[22px] border border-[#E8E0D4] bg-white px-4 py-4 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_12px_28px_-20px_rgba(30,26,22,0.1)] sm:px-7 sm:py-5"
    >
      <div className="relative">
        {/* Track line */}
        <div
          aria-hidden="true"
          className="absolute left-5 right-5 top-5 h-[2px] rounded-full bg-[#EFE7DB]"
        >
          <motion.div
            initial={false}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
            className="h-full rounded-full bg-gradient-to-r from-[#B8502C] to-[#B88B4A]"
          />
        </div>

        <ol className="relative grid grid-cols-4 gap-2">
          {steps.map((step) => {
            const isCompleted = step.id < currentStep;
            const isActive = step.id === currentStep;
            const isClickable = Boolean(onStepSelect);

            return (
              <li key={step.id} className="flex flex-col items-center text-center">
                <button
                  type="button"
                  onClick={() => isClickable && onStepSelect(step.id)}
                  aria-current={isActive ? 'step' : undefined}
                  className={cn(
                    'group flex flex-col items-center focus-visible:outline-offset-4',
                    isClickable ? 'cursor-pointer' : 'cursor-default'
                  )}
                >
                  <span
                    className={cn(
                      'relative flex h-10 w-10 items-center justify-center rounded-full border text-sm font-semibold transition-all duration-300',
                      isActive &&
                        'border-[#B8502C] bg-[#B8502C] text-white shadow-[0_8px_20px_-6px_rgba(184,80,44,0.55)] ring-4 ring-[#F7E6DE]',
                      isCompleted &&
                        'border-[#1F3B34] bg-[#1F3B34] text-white',
                      !isActive &&
                        !isCompleted &&
                        'border-[#E2D8C7] bg-[#FAF7F2] text-[#7A6F62] group-hover:border-[#D7CCB9] group-hover:text-[#1E1A16]'
                    )}
                  >
                    {isCompleted ? (
                      <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
                    ) : (
                      step.id
                    )}
                  </span>

                  <span
                    className={cn(
                      'mt-2.5 hidden text-xs font-semibold sm:block sm:text-[13px]',
                      isActive
                        ? 'text-[#1E1A16]'
                        : isCompleted
                        ? 'text-[#1F3B34]'
                        : 'text-[#7A6F62]'
                    )}
                  >
                    {step.label}
                  </span>
                  <span
                    className={cn(
                      'mt-2 text-[11px] font-semibold sm:hidden',
                      isActive ? 'text-[#1E1A16]' : 'text-[#7A6F62]'
                    )}
                  >
                    {step.short}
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
