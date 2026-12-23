import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, RefreshCw, Save, Sparkles } from 'lucide-react';
import { Button } from '../ui/Button';
import { EDITORIAL_EASE } from '../common/MotionPrimitives';
import { formatINR } from '../../utils/formatters';

export function PricingSummary({
  hasResult,
  isProcessing,
  selectedPrice,
  saveStatus, // '' | 'saved-analysis' | 'saved-price'
  onSaveAnalysis,
  onRecalculate,
  onUsePrice,
}) {
  return (
    <div className="sticky bottom-3 z-20 mt-8 sm:bottom-5">
      <div className="flex flex-col gap-3 rounded-[24px] border border-[#E2D8C7] bg-[#FAF7F2]/94 px-4 py-3.5 shadow-[0_18px_48px_-16px_rgba(30,26,22,0.22)] backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2 text-xs sm:text-[13px]" aria-live="polite">
          <AnimatePresence mode="wait">
            {saveStatus === 'saved-price' ? (
              <motion.span
                key="saved-price"
                initial={{ opacity: 0, y: 4, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                className="inline-flex items-center gap-2 rounded-full bg-[#E2ECE8] px-3 py-1 font-semibold text-[#1F3B34]"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                Price saved to product ({formatINR(selectedPrice)})
              </motion.span>
            ) : saveStatus === 'saved-analysis' ? (
              <motion.span
                key="saved-analysis"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="inline-flex items-center gap-1.5 font-semibold text-[#7D5B26]"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                Analysis saved to KalaBackend
              </motion.span>
            ) : (
              <motion.span
                key="hint"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-[#52493F]"
              >
                {hasResult
                  ? `Selected price: ${formatINR(selectedPrice)} · Adjust anytime`
                  : 'Enter your costs and tap Analyze to get a fair range.'}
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
            onClick={onSaveAnalysis}
            className="flex-1 sm:flex-none"
          >
            Save Analysis
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="md"
            leftIcon={RefreshCw}
            disabled={isProcessing}
            onClick={onRecalculate}
            className="flex-1 border border-[#E2D8C7] bg-white sm:flex-none"
          >
            Recalculate
          </Button>
          <Button
            type="button"
            variant="primary"
            size="md"
            leftIcon={Sparkles}
            disabled={!hasResult || isProcessing}
            onClick={onUsePrice}
            className="w-full sm:w-auto"
          >
            Use This Price
          </Button>
          {saveStatus === 'saved-price' && (
            <Button
              to="/marketplace"
              variant="secondary"
              size="md"
              rightIcon={ArrowRight}
              className="w-full sm:w-auto"
            >
              Explore Marketplace
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
