import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { CraftVisualPlaceholder } from '../common/CraftVisualPlaceholder';
import { EDITORIAL_EASE } from '../common/MotionPrimitives';
import { cn } from '../../utils/cn';

/**
 * Premium product gallery strictly scoped to the product's own images.
 * When dedicated photos are pending, renders 3 product-specific angle placeholders
 * (Front View / Craft Detail / Material & Finish) — never another product's photo.
 */
export function ProductGallery({ productId, images, productName, productMeta }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [failedSrcs, setFailedSrcs] = useState(() => new Set());
  const dragStartX = useRef(null);

  const safeImages = (Array.isArray(images) ? images.filter(Boolean) : []).filter(
    (src) => !failedSrcs.has(src)
  );
  const hasRealPhotos = safeImages.length > 0;
  const placeholderAngles = productMeta?.angleLabels || [
    'Front View',
    'Craft Detail',
    'Material & Finish',
  ];
  const slideCount = hasRealPhotos ? safeImages.length : placeholderAngles.length;
  const activeSrc = hasRealPhotos ? safeImages[activeIndex] || safeImages[0] : null;

  useEffect(() => {
    setActiveIndex(0);
    setZoomed(false);
    setFullscreenOpen(false);
    setFailedSrcs(new Set());
  }, [productId, productName]);

  useEffect(() => {
    if (!fullscreenOpen || !hasRealPhotos) return;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setFullscreenOpen(false);
      if (event.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev + 1) % safeImages.length);
      }
      if (event.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev - 1 + safeImages.length) % safeImages.length);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [fullscreenOpen, hasRealPhotos, safeImages.length]);

  const goPrev = () => {
    setZoomed(false);
    setActiveIndex((prev) => (prev - 1 + slideCount) % slideCount);
  };

  const goNext = () => {
    setZoomed(false);
    setActiveIndex((prev) => (prev + 1) % slideCount);
  };

  const handlePointerDown = (event) => {
    dragStartX.current = event.clientX;
  };

  const handlePointerUp = (event) => {
    if (dragStartX.current === null) return;
    const delta = event.clientX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(delta) > 48 && slideCount > 1) {
      if (delta < 0) goNext();
      else goPrev();
    }
  };

  return (
    <div className="space-y-4">
      {/* Main Stage */}
      <div
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        className="group relative aspect-[4/4.2] overflow-hidden rounded-[28px] border border-[#E8E0D4] bg-[#F2ECE1] shadow-[0_2px_12px_-2px_rgba(30,26,22,0.04),0_24px_56px_-26px_rgba(30,26,22,0.18)] sm:aspect-[4/4]"
      >
        <AnimatePresence mode="wait">
          {hasRealPhotos ? (
            <motion.img
              key={`${productName}-${activeIndex}`}
              src={activeSrc}
              alt={`${productName} — view ${activeIndex + 1} of ${safeImages.length}`}
              onError={() => {
                if (typeof import.meta !== 'undefined' && import.meta.env?.DEV) {
                  console.warn('[Marketplace Image Error] Failed to load gallery image:', {
                    productId,
                    productName,
                    url: activeSrc,
                  });
                }
                setFailedSrcs((prev) => new Set([...prev, activeSrc]));
                setActiveIndex(0);
              }}
              initial={{ opacity: 0.35, scale: 1.02 }}
              animate={{ opacity: 1, scale: zoomed ? 1.45 : 1 }}
              exit={{ opacity: 0.35 }}
              transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
              onClick={() => setZoomed((prev) => !prev)}
              className={cn(
                'h-full w-full select-none object-cover transition-transform duration-500',
                zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in group-hover:scale-[1.03]'
              )}
              draggable={false}
            />
          ) : (
            <motion.div
              key={`${productName}-ph-${activeIndex}`}
              initial={{ opacity: 0.4 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0.4 }}
              transition={{ duration: 0.25 }}
              className="h-full w-full"
            >
              <CraftVisualPlaceholder
                categoryId={productMeta?.categoryId}
                subcategory={productMeta?.subcategory}
                productName={productName}
                state={productMeta?.state}
                angleLabel={placeholderAngles[activeIndex]}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Zoom & Fullscreen (real photo only) */}
        {hasRealPhotos && (
          <div className="absolute right-3.5 top-3.5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setZoomed((prev) => !prev)}
              aria-label={zoomed ? 'Zoom out image' : 'Zoom in image'}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/60 bg-[#FAF7F2]/90 text-[#1E1A16] shadow-sm backdrop-blur-md transition hover:bg-white cursor-pointer"
            >
              {zoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setFullscreenOpen(true)}
              aria-label="Open fullscreen image view"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/60 bg-[#FAF7F2]/90 text-[#1E1A16] shadow-sm backdrop-blur-md transition hover:bg-white cursor-pointer"
            >
              <Maximize2 className="h-4 w-4" />
            </button>
          </div>
        )}

        {slideCount > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous view"
              className="absolute left-3.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/60 bg-[#FAF7F2]/90 text-[#1E1A16] shadow-sm backdrop-blur-md transition hover:bg-white cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next view"
              className="absolute right-3.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/60 bg-[#FAF7F2]/90 text-[#1E1A16] shadow-sm backdrop-blur-md transition hover:bg-white cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnail Strip */}
      {slideCount > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-1">
          {Array.from({ length: slideCount }).map((_, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setZoomed(false);
                  setActiveIndex(idx);
                }}
                aria-label={`Select view ${idx + 1}`}
                className={cn(
                  'relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 transition cursor-pointer',
                  active
                    ? 'border-[#B8502C] shadow-sm'
                    : 'border-transparent opacity-70 hover:opacity-100'
                )}
              >
                {hasRealPhotos ? (
                  <img
                    src={safeImages[idx]}
                    alt={`${productName} thumbnail ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <CraftVisualPlaceholder
                    categoryId={productMeta?.categoryId}
                    compact
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {fullscreenOpen && hasRealPhotos && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${productName} fullscreen gallery`}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setFullscreenOpen(false)}
              className="absolute inset-0 bg-[#1E1A16]/90 backdrop-blur-md"
            />
            <button
              type="button"
              onClick={() => setFullscreenOpen(false)}
              aria-label="Close fullscreen view"
              className="absolute right-5 top-5 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <motion.img
              key={`fs-${activeIndex}`}
              src={activeSrc}
              alt={`${productName} enlarged view ${activeIndex + 1}`}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25 }}
              className="relative z-10 max-h-[82vh] w-auto rounded-2xl object-contain shadow-2xl"
            />
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
