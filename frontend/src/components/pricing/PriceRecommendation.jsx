import { motion } from 'framer-motion';
import { IndianRupee, SlidersHorizontal, Sparkles, TrendingUp } from 'lucide-react';
import { PriceRangeChart } from './PriceRangeChart';
import { TiltSurface } from '../ui/TiltSurface';
import { Button } from '../ui/Button';
import { ProductImage } from '../product/ProductImage';
import { formatINR } from '../../utils/formatters';
import { EDITORIAL_EASE } from '../common/MotionPrimitives';

/**
 * Empty state featuring a tasteful minimal 3D Craftsmanship + Value + Pricing card.
 */
function EmptyPricingStage({ product, onAnalyze }) {
  return (
    <div className="jaali-pattern flex min-h-[450px] flex-col items-center justify-center rounded-[26px] border border-[#E7D6B6] bg-gradient-to-br from-[#FFFFFF] via-[#FCF8F0] to-[#F3E8D4] px-6 py-12 text-center shadow-[0_2px_12px_-2px_rgba(30,26,22,0.04),0_20px_48px_-24px_rgba(166,123,62,0.18)] sm:px-10">
      <TiltSurface maxTilt={6} sheen={false} className="mb-7 w-full max-w-[260px]">
        <div className="relative mx-auto flex h-[200px] w-[220px] items-center justify-center">
          <div
            className="arch-frame relative h-[176px] w-[148px] overflow-hidden border-2 border-white bg-[#F2ECE1] p-1.5 shadow-[0_24px_50px_-18px_rgba(30,26,22,0.28)]"
            style={{ transform: 'translateZ(6px)' }}
          >
            {product.image ? (
              <ProductImage
                image={product.images?.length ? product.images : product.image}
                alt={product.name}
                className="arch-frame h-full w-full object-cover"
              />
            ) : (
              <div className="arch-frame flex h-full w-full items-center justify-center bg-[#EAE0D0] text-xs font-semibold text-[#7A6F62]">
                {product.name}
              </div>
            )}
          </div>

          {/* Floating Fair Value chip */}
          <motion.span
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -left-3 top-7 inline-flex items-center gap-1.5 rounded-2xl border border-[#E7D6B6] bg-white px-3 py-2 text-[11px] font-semibold text-[#7D5B26] shadow-[0_14px_28px_-12px_rgba(30,26,22,0.22)]"
            style={{ transform: 'translateZ(28px)' }}
          >
            <IndianRupee className="h-3.5 w-3.5 text-[#A67B3E]" aria-hidden="true" />
            Fair Value
          </motion.span>

          {/* Floating Market chip */}
          <motion.span
            animate={{ y: [0, 4, 0] }}
            transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut', delay: 0.7 }}
            className="absolute -right-4 bottom-8 inline-flex items-center gap-1.5 rounded-2xl border border-[#C5D8D0] bg-white px-3 py-2 text-[11px] font-semibold text-[#1F3B34] shadow-[0_14px_28px_-12px_rgba(30,26,22,0.22)]"
            style={{ transform: 'translateZ(30px)' }}
          >
            <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
            Margin Protected
          </motion.span>
        </div>
      </TiltSurface>

      <h3 className="font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16] sm:text-[26px]">
        Analyze My Price
      </h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-[#52493F]">
        Our AI will consider product costs, craftsmanship, positioning and market signals to suggest a competitive range.
      </p>

      <div className="mt-6">
        <Button
          type="button"
          variant="primary"
          size="lg"
          leftIcon={Sparkles}
          onClick={onAnalyze}
        >
          Get AI Price Recommendation
        </Button>
      </div>
    </div>
  );
}

/**
 * Recommendation hero, visual Cost vs Selling Price breakdown,
 * interactive price slider (₹500 – ₹5,000), 3-card comparison, and range chart.
 */
export function PriceRecommendation({
  hasResult,
  product,
  totalCost,
  recommendation,
  selectedPrice,
  onPriceChange,
  onAnalyze,
}) {
  if (!hasResult || !recommendation) {
    return <EmptyPricingStage product={product} onAnalyze={onAnalyze} />;
  }

  const margin = selectedPrice - totalCost;
  const marginPct = selectedPrice > 0 ? Math.round((margin / selectedPrice) * 100) : 0;
  const costShare =
    selectedPrice > 0 ? Math.max(0, Math.min(100, (totalCost / selectedPrice) * 100)) : 100;
  const isHealthyMargin = margin >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
      className="space-y-5"
    >
      {/* 1. Hero Recommendation Card */}
      <section className="jaali-pattern relative overflow-hidden rounded-[26px] border border-[#E5D5BE] bg-gradient-to-br from-[#1E1A16] via-[#27211C] to-[#1F3B34] p-6 text-[#FAF7F2] shadow-[0_24px_60px_-24px_rgba(30,26,22,0.38)] sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-[#B88B4A]/20 blur-3xl"
        />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DFB97E]/30 bg-[#FAF7F2]/8 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#DFB97E]">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Recommended Selling Price
            </span>

            <motion.p
              key={recommendation.recommended}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
              className="mt-4 font-display text-5xl font-medium leading-none tracking-[-0.03em] text-[#FAF7F2] sm:text-[56px]"
            >
              {formatINR(recommendation.recommended)}
            </motion.p>

            <p className="mt-2.5 text-sm font-medium text-[#DFB97E]">
              Suggested range: {formatINR(recommendation.rangeMin)} –{' '}
              {formatINR(recommendation.rangeMax)}
            </p>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-[#FAF7F2]/72">
              Transparent cost-plus estimate blended with live KalaSangam catalog listings. Not a guaranteed market price — you control the final price.
            </p>
          </div>

          <div className="shrink-0 rounded-2xl border border-[#FAF7F2]/14 bg-[#FAF7F2]/8 px-4 py-3 backdrop-blur-sm">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#FAF7F2]/65">
              Active Selection
            </p>
            <p className="mt-1 font-display text-2xl font-medium text-[#FAF7F2]">
              {formatINR(selectedPrice)}
            </p>
            <p
              className={`mt-0.5 text-xs font-semibold ${
                isHealthyMargin ? 'text-[#A5DFC4]' : 'text-[#F6B49B]'
              }`}
            >
              {marginPct}% est. margin
            </p>
          </div>
        </div>
      </section>

      {/* 2. Three-Card Comparison (Your Cost / Suggested Price / Your Margin) */}
      <div className="grid gap-3.5 sm:grid-cols-3">
        <div className="rounded-[20px] border border-[#E8E0D4] bg-white p-4 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04)]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7A6F62]">
            Your Cost
          </p>
          <p className="mt-1.5 font-display text-2xl font-medium tracking-[-0.025em] text-[#1E1A16]">
            {formatINR(totalCost)}
          </p>
          <p className="mt-0.5 text-[11px] text-[#7A6F62]">Per unit base</p>
        </div>

        <div className="rounded-[20px] border border-[#E7D6B6] bg-[#FCF9F1] p-4 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04)]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7D5B26]">
            Suggested Price
          </p>
          <p className="mt-1.5 font-display text-2xl font-medium tracking-[-0.025em] text-[#1E1A16]">
            {formatINR(selectedPrice)}
          </p>
          <p className="mt-0.5 text-[11px] text-[#7D5B26]">Adjustable below</p>
        </div>

        <div
          className={`rounded-[20px] border p-4 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04)] ${
            isHealthyMargin
              ? 'border-[#CADBD4] bg-[#F1F6F4]'
              : 'border-[#EBCAB9] bg-[#FCF4F0]'
          }`}
        >
          <p
            className={`text-[11px] font-semibold uppercase tracking-[0.12em] ${
              isHealthyMargin ? 'text-[#1F3B34]' : 'text-[#963E1F]'
            }`}
          >
            Your Margin
          </p>
          <p className="mt-1.5 font-display text-2xl font-medium tracking-[-0.025em] text-[#1E1A16]">
            {formatINR(margin)}
          </p>
          <p
            className={`mt-0.5 text-[11px] font-semibold ${
              isHealthyMargin ? 'text-[#1F3B34]' : 'text-[#963E1F]'
            }`}
          >
            {marginPct}% of selling price
          </p>
        </div>
      </div>

      {/* 3. Cost vs Selling Price Visual Split */}
      <section className="rounded-[24px] border border-[#E8E0D4] bg-white p-5 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_14px_34px_-22px_rgba(30,26,22,0.12)] sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-lg font-medium text-[#1E1A16]">
            Cost vs Selling Price
          </h3>
          <span className="text-xs font-semibold text-[#1F3B34]">
            Estimated Margin: {formatINR(margin)} ({marginPct}%)
          </span>
        </div>

        <div className="flex h-4 w-full overflow-hidden rounded-full bg-[#EFE7DB]">
          <motion.div
            animate={{ width: `${costShare}%` }}
            transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
            className="h-full bg-[#B88B4A]"
            title={`Cost: ${formatINR(totalCost)}`}
          />
          {isHealthyMargin && (
            <motion.div
              animate={{ width: `${100 - costShare}%` }}
              transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
              className="h-full bg-[#1F3B34]"
              title={`Margin: ${formatINR(margin)}`}
            />
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#52493F]">
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#B88B4A]" aria-hidden="true" />
            Total Cost ({formatINR(totalCost)})
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#1F3B34]" aria-hidden="true" />
            Estimated Margin ({formatINR(margin)})
          </span>
        </div>
      </section>

      {/* 4. Price Adjustment Slider (₹500 – ₹5,000) */}
      <section className="rounded-[24px] border border-[#E8E0D4] bg-white p-5 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_14px_34px_-22px_rgba(30,26,22,0.12)] sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F7E6DE] text-[#B8502C]">
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-display text-lg font-medium text-[#1E1A16]">
                Adjust Your Price
              </h3>
              <p className="text-[11px] text-[#7A6F62]">
                Move slider or type a custom amount (₹500 – ₹5,000)
              </p>
            </div>
          </div>

          <div className="flex items-center rounded-xl border border-[#D7CCB9] bg-[#FAF7F2] px-3 focus-within:border-[#B8502C] focus-within:bg-white">
            <IndianRupee className="h-3.5 w-3.5 text-[#7A6F62]" aria-hidden="true" />
            <input
              type="number"
              min="500"
              max="5000"
              step="10"
              aria-label="Custom selling price in rupees"
              value={selectedPrice}
              onChange={(event) => {
                const raw = Number(event.target.value);
                if (!Number.isNaN(raw)) {
                  onPriceChange(Math.max(0, Math.min(25000, raw)));
                }
              }}
              className="min-h-[40px] w-24 bg-transparent pl-1 text-sm font-semibold text-[#1E1A16] focus:outline-none"
            />
          </div>
        </div>

        <input
          type="range"
          min="500"
          max="5000"
          step="10"
          value={Math.max(500, Math.min(5000, selectedPrice))}
          onChange={(event) => onPriceChange(Number(event.target.value))}
          aria-label="Adjust selling price between 500 and 5000 rupees"
          className="craft-slider w-full"
        />

        <div className="mt-2 flex items-center justify-between text-[11px] font-medium text-[#7A6F62]">
          <span>₹500</span>
          <button
            type="button"
            onClick={() => onPriceChange(recommendation.recommended)}
            className="font-semibold text-[#B8502C] hover:underline cursor-pointer"
          >
            Reset to {formatINR(recommendation.recommended)}
          </button>
          <span>₹5,000</span>
        </div>
      </section>

      {/* 5. Horizontal Price Range Visualization */}
      <PriceRangeChart bands={recommendation.bands} activePrice={selectedPrice} />
    </motion.div>
  );
}
