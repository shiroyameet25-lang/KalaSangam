import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, RefreshCw, Save, Sparkles } from 'lucide-react';
import { Button } from '../ui/Button';
import { EDITORIAL_EASE } from '../common/MotionPrimitives';

/**
 * Sticky bottom action area with Save Draft, Regenerate, Save Catalog
 * and calm animated success feedback.
 */
export function CatalogActions({
  hasCatalog,
  isProcessing,
  saveStatus, // '' | 'draft' | 'saved'
  onSaveDraft,
  onRegenerate,
  onSaveCatalog,
}) {
  return (
    <div className="sticky bottom-3 z-20 mt-8 sm:bottom-5">
      <div className="flex flex-col gap-3 rounded-[24px] border border-[#E2D8C7] bg-[#FAF7F2]/94 px-4 py-3.5 shadow-[0_18px_48px_-16px_rgba(30,26,22,0.22)] backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2 text-xs sm:text-[13px]" aria-live="polite">
          <AnimatePresence mode="wait">
            {saveStatus === 'saved' ? (
              <motion.span
                key="saved"
                initial={{ opacity: 0, y: 4, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                className="inline-flex items-center gap-2 rounded-full bg-[#E2ECE8] px-3 py-1 font-semibold text-[#1F3B34]"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                Catalog saved successfully
              </motion.span>
            ) : saveStatus === 'draft' ? (
              <motion.span
                key="draft"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="inline-flex items-center gap-1.5 font-semibold text-[#7D5B26]"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                Draft saved locally (demo mode)
              </motion.span>
            ) : (
              <motion.span
                key="hint"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-[#52493F]"
              >
                {hasCatalog
                  ? 'Review, edit in any language, then save your catalog.'
                  : 'Choose a language and tap Generate Catalog to preview.'}
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
          <Button
            type="button"
            variant="outline"
            size="md"
            leftIcon={Save}
            onClick={onSaveDraft}
            className="flex-1 sm:flex-none"
          >
            Save Draft
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="md"
            leftIcon={RefreshCw}
            disabled={isProcessing}
            onClick={onRegenerate}
            className="flex-1 border border-[#E2D8C7] bg-white sm:flex-none"
          >
            Regenerate
          </Button>
          <Button
            type="button"
            variant="primary"
            size="md"
            leftIcon={Sparkles}
            disabled={!hasCatalog || isProcessing}
            onClick={onSaveCatalog}
            className="w-full sm:w-auto"
          >
            Save Catalog
          </Button>
          {saveStatus === 'saved' && (
            <Button
              to="/pricing-assistant"
              variant="secondary"
              size="md"
              rightIcon={ArrowRight}
              className="w-full sm:w-auto"
            >
              Check Fair Price
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
