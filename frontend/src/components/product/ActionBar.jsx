import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Save } from 'lucide-react';
import { Button } from '../ui/Button';

/**
 * Sticky bottom action bar keeping primary & draft actions easy to reach
 * on desktop, tablet, and mobile.
 */
export function ActionBar({
  onSaveDraft,
  onContinue,
  draftSaved,
  currentStep,
  totalSteps = 4,
  helperText,
}) {
  const isFinalStep = currentStep === totalSteps;

  return (
    <div className="sticky bottom-3 z-20 mt-8 sm:bottom-5">
      <div className="flex flex-col gap-3 rounded-[24px] border border-[#E2D8C7] bg-[#FAF7F2]/94 px-4 py-3.5 shadow-[0_18px_48px_-16px_rgba(30,26,22,0.22)] backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2.5 text-xs sm:text-[13px]">
          <AnimatePresence mode="wait">
            {draftSaved ? (
              <motion.span
                key="saved"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="inline-flex items-center gap-1.5 font-semibold text-[#1F3B34]"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                Draft saved locally (demo state)
              </motion.span>
            ) : (
              <motion.span
                key="hint"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-[#52493F]"
              >
                {helperText || `Step ${currentStep} of ${totalSteps} · Frontend preview mode`}
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center sm:gap-3">
          <Button
            type="button"
            variant="outline"
            size="md"
            leftIcon={Save}
            onClick={onSaveDraft}
            className="w-full sm:w-auto"
          >
            Save as Draft
          </Button>
          <Button
            type="button"
            variant="primary"
            size="md"
            rightIcon={ArrowRight}
            onClick={onContinue}
            className="w-full sm:w-auto"
          >
            {isFinalStep ? 'Finish Review' : 'Continue'}
          </Button>
        </div>
      </div>
    </div>
  );
}
