import { motion } from 'framer-motion';
import { Star, Trash2 } from 'lucide-react';
import { cn } from '../../utils/cn';
import { EDITORIAL_EASE } from '../common/MotionPrimitives';
import { ProductImage } from './ProductImage';

export function ImagePreviewCard({ image, isCover, onSetCover, onRemove }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
      className={cn(
        'group relative overflow-hidden rounded-2xl border bg-[#FAF7F2] transition-all duration-300',
        isCover
          ? 'border-[#B8502C] ring-2 ring-[#B8502C]/20 shadow-[0_14px_30px_-14px_rgba(184,80,44,0.3)]'
          : 'border-[#E8E0D4] hover:border-[#D7CCB9] hover:shadow-[0_14px_28px_-14px_rgba(30,26,22,0.16)]'
      )}
    >
      <div className="relative aspect-square overflow-hidden bg-[#F2ECE1]">
        <ProductImage
          image={image.url}
          alt={image.name}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
        />

        {/* Cover Badge */}
        {isCover && (
          <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-[#B8502C] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-white shadow-sm">
            <Star className="h-3 w-3 fill-white" aria-hidden="true" />
            Cover
          </span>
        )}

        {/* Remove Button */}
        <button
          type="button"
          onClick={() => onRemove(image.id)}
          aria-label={`Remove ${image.name}`}
          className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-[#E8E0D4] bg-white/92 text-[#52493F] shadow-sm backdrop-blur-sm transition hover:border-[#B8502C]/40 hover:bg-[#F7E6DE] hover:text-[#963E1F] cursor-pointer"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="flex items-center justify-between gap-2 p-2.5">
        <span className="truncate text-[11px] font-medium text-[#52493F]" title={image.name}>
          {image.name}
        </span>

        {!isCover && (
          <button
            type="button"
            onClick={() => onSetCover(image.id)}
            className="shrink-0 rounded-full border border-[#E2D8C7] bg-white px-2.5 py-1 text-[10px] font-semibold text-[#1E1A16] transition hover:border-[#B8502C] hover:text-[#B8502C] cursor-pointer"
          >
            Set Cover
          </button>
        )}
      </div>
    </motion.div>
  );
}
