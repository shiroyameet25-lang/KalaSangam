import { motion } from 'framer-motion';
import { formatINR } from '../../utils/formatters';
import { EDITORIAL_EASE } from '../common/MotionPrimitives';
import { cn } from '../../utils/cn';

/**
 * Responsive horizontal price-range visualization highlighting the recommended band
 * and moving the active indicator smoothly as the artisan adjusts the price slider.
 */
export function PriceRangeChart({ bands, activePrice }) {
  const minBand = bands[0].value;
  const maxBand = bands[bands.length - 1].value;
  const span = Math.max(maxBand - minBand, 1);

  const pct = (value) => Math.max(0, Math.min(100, ((value - minBand) / span) * 100));
  const recStart = pct(bands[1].value);
  const recWidth = pct(bands[3].value) - recStart;
  const markerPos = pct(activePrice);

  return (
    <section
      aria-label="Price range visualization"
      className="rounded-[24px] border border-[#E8E0D4] bg-white p-5 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_14px_34px_-22px_rgba(30,26,22,0.12)] sm:p-6"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1F3B34]">
            Positioning Map
          </p>
          <h3 className="mt-0.5 font-display text-xl font-medium text-[#1E1A16]">
            Price Range Overview
          </h3>
        </div>
        <span className="rounded-full bg-[#E2ECE8] px-3 py-1 text-[11px] font-semibold text-[#1F3B34]">
          Your price: {formatINR(activePrice)}
        </span>
      </div>

      {/* Horizontal Track */}
      <div className="relative px-2 pb-4 pt-9">
        {/* Track Base */}
        <div className="relative h-3.5 w-full rounded-full bg-gradient-to-r from-[#EFE8DC] via-[#E5D5BE] to-[#E8D5C4]">
          {/* Highlighted Recommended Range */}
          <motion.div
            initial={{ opacity: 0, scaleX: 0.4 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
            style={{
              left: `${recStart}%`,
              width: `${recWidth}%`,
              transformOrigin: 'center',
            }}
            className="absolute inset-y-0 rounded-full bg-gradient-to-r from-[#1F3B34] via-[#2B5248] to-[#B88B4A] shadow-[0_4px_14px_-4px_rgba(31,59,52,0.45)]"
          />

          {/* Live Active Price Marker */}
          <motion.div
            animate={{ left: `${markerPos}%` }}
            transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
          >
            <div className="relative flex flex-col items-center">
              <span className="absolute -top-9 whitespace-nowrap rounded-full bg-[#1E1A16] px-2.5 py-0.5 text-[10px] font-semibold text-[#FAF7F2] shadow-md">
                {formatINR(activePrice)}
              </span>
              <span className="h-5 w-5 rounded-full border-[3px] border-white bg-[#B8502C] shadow-[0_4px_12px_rgba(30,26,22,0.3)]" />
            </div>
          </motion.div>
        </div>
      </div>

      {/* 5 Band Labels (responsive grid) */}
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {bands.map((band) => {
          const isRecommended = band.key === 'recommended';
          return (
            <div
              key={band.key}
              className={cn(
                'rounded-2xl border p-2.5 text-center transition-colors',
                isRecommended
                  ? 'border-[#1F3B34] bg-[#F1F6F4]'
                  : 'border-[#EFE7DB] bg-[#FAF7F2]/65'
              )}
            >
              <p
                className={cn(
                  'text-[10px] font-semibold uppercase tracking-[0.06em]',
                  isRecommended ? 'text-[#1F3B34]' : 'text-[#7A6F62]'
                )}
              >
                {band.label}
              </p>
              <p
                className={cn(
                  'mt-1 text-sm font-semibold',
                  isRecommended ? 'text-[#1E1A16]' : 'text-[#52493F]'
                )}
              >
                {formatINR(band.value)}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
