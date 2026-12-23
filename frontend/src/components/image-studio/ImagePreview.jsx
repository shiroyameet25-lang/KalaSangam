import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { cn } from '../../utils/cn';
import { EDITORIAL_EASE } from '../common/MotionPrimitives';

const BACKDROP_STYLES = {
  original: { backgroundColor: '#EFE8DC' },
  white: { backgroundColor: '#FFFFFF' },
  neutral: { background: 'linear-gradient(145deg, #F8F3EB 0%, #EDE4D5 100%)' },
  transparent: {
    backgroundImage:
      'linear-gradient(45deg, #ece6dc 25%, transparent 25%), linear-gradient(-45deg, #ece6dc 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ece6dc 75%), linear-gradient(-45deg, transparent 75%, #ece6dc 75%)',
    backgroundSize: '20px 20px',
    backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0',
    backgroundColor: '#FAF7F2',
  },
};

/**
 * Center studio canvas displaying the uploaded product image with
 * live zoom, rotation, preset aspect frame, and soft filter previews.
 */
export function ImagePreview({
  image,
  zoom,
  rotation,
  background,
  enhancements,
  preset,
}) {
  const brightness = enhancements.lighting ? 1.04 : 0.92;
  const contrast = enhancements.details ? 1.06 : 0.94;
  const saturate = enhancements.ecommerce ? 1.1 : 0.96;
  const filterString = `brightness(${brightness}) contrast(${contrast}) saturate(${saturate})`;

  const isFramed = background !== 'original';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
      className="relative flex min-h-[380px] items-center justify-center overflow-hidden rounded-[26px] border border-[#E8E0D4] p-5 shadow-[0_2px_12px_-2px_rgba(30,26,22,0.04),0_20px_50px_-24px_rgba(30,26,22,0.14)] sm:min-h-[450px] sm:p-8"
      style={BACKDROP_STYLES[background] || BACKDROP_STYLES.neutral}
    >
      {/* Subtle preset ratio label */}
      <div className="pointer-events-none absolute left-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full bg-[#1E1A16]/72 px-3 py-1 text-[11px] font-medium text-[#FAF7F2] backdrop-blur-md">
        <Sparkles className="h-3 w-3 text-[#DFB97E]" aria-hidden="true" />
        <span>
          {preset.title} · {preset.ratio}
        </span>
      </div>

      {/* Live Preview Container constrained to selected Marketplace Preset */}
      <div
        className={cn(
          'relative w-full overflow-hidden transition-all duration-500 ease-out',
          preset.aspectClass,
          preset.id === 'social' ? 'max-w-[320px]' : 'max-w-[440px]',
          isFramed
            ? 'rounded-[22px] border border-white/80 shadow-[0_28px_60px_-22px_rgba(30,26,22,0.24)]'
            : 'rounded-[18px] shadow-[0_18px_40px_-20px_rgba(30,26,22,0.18)]'
        )}
      >
        <motion.img
          src={image.url}
          alt={image.name || 'Uploaded artisan product preview'}
          animate={{ scale: zoom, rotate: rotation }}
          transition={{ type: 'spring', stiffness: 220, damping: 28 }}
          style={{ filter: filterString }}
          className="h-full w-full select-none object-cover will-change-transform"
          draggable={false}
        />
      </div>

      {/* Quiet bottom helper hint */}
      <p className="pointer-events-none absolute bottom-3.5 right-4 rounded-full bg-white/80 px-3 py-1 text-[10px] font-medium text-[#52493F] backdrop-blur-sm">
        Live preview · Click “Enhance with AI” to compare
      </p>
    </motion.div>
  );
}
