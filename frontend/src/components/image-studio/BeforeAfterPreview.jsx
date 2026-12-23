import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { MoveHorizontal, Sparkles } from 'lucide-react';
import { EDITORIAL_EASE } from '../common/MotionPrimitives';
import { cn } from '../../utils/cn';

const AFTER_BACKDROP = {
  original: '#EFE8DC',
  white: '#FFFFFF',
  neutral: '#F6F0E6',
  transparent: '#FAF7F2',
};

/**
 * Interactive pointer, touch & keyboard accessible Before / After comparison slider.
 */
export function BeforeAfterPreview({ image, background, preset }) {
  const containerRef = useRef(null);
  const [position, setPosition] = useState(52);
  const [dragging, setDragging] = useState(false);

  const updateFromClientX = (clientX) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const next = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(4, Math.min(96, next)));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
      className="space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="inline-flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#E2ECE8] px-3 py-1 text-xs font-semibold text-[#1F3B34]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            AI Enhanced
          </span>
          <span className="text-xs text-[#7A6F62]">
            Drag slider to compare Before &amp; After
          </span>
        </div>
        <span className="text-xs font-medium text-[#52493F]">
          {preset.title} · {preset.ratio}
        </span>
      </div>

      <div
        className="flex min-h-[380px] items-center justify-center rounded-[26px] border border-[#E2D8C7] p-4 shadow-[0_2px_12px_-2px_rgba(30,26,22,0.04),0_22px_52px_-24px_rgba(30,26,22,0.16)] sm:min-h-[450px] sm:p-7"
        style={{ backgroundColor: AFTER_BACKDROP[background] || '#F6F0E6' }}
      >
        <div
          ref={containerRef}
          onPointerDown={(event) => {
            setDragging(true);
            updateFromClientX(event.clientX);
            event.currentTarget.setPointerCapture?.(event.pointerId);
          }}
          onPointerMove={(event) => {
            if (!dragging) return;
            updateFromClientX(event.clientX);
          }}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
          className={cn(
            'relative w-full touch-none select-none overflow-hidden rounded-[20px] border border-white/80 shadow-[0_24px_54px_-20px_rgba(30,26,22,0.26)] cursor-ew-resize',
            preset.aspectClass,
            preset.id === 'social' ? 'max-w-[330px]' : 'max-w-[460px]'
          )}
        >
          {/* AFTER Layer (full width underneath) */}
          <img
            src={image.url}
            alt="AI enhanced marketplace-ready preview"
            className="h-full w-full object-cover"
            style={{
              filter: 'brightness(1.06) contrast(1.06) saturate(1.1)',
            }}
            draggable={false}
          />

          {/* BEFORE Layer (clipped cleanly from left) */}
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
          >
            <img
              src={image.url}
              alt="Original unenhanced workshop image"
              className="h-full w-full object-cover"
              style={{
                filter: 'brightness(0.76) contrast(0.84) saturate(0.62) sepia(0.18)',
              }}
              draggable={false}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,transparent_20%,rgba(30,26,22,0.38)_100%)]"
            />
          </div>

          {/* Corner Labels */}
          <span className="pointer-events-none absolute left-3.5 top-3.5 rounded-full bg-[#1E1A16]/72 px-3 py-1 text-[11px] font-semibold text-[#FAF7F2] backdrop-blur-md">
            Before
          </span>
          <span className="pointer-events-none absolute right-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-[#1F3B34]/88 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
            <Sparkles className="h-3 w-3 text-[#DFB97E]" aria-hidden="true" />
            After
          </span>

          {/* Vertical Divider Line + Handle */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 w-[2px] -translate-x-1/2 bg-white shadow-[0_0_12px_rgba(30,26,22,0.45)]"
            style={{ left: `${position}%` }}
          >
            <span className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#B8502C] text-white shadow-[0_8px_20px_-4px_rgba(30,26,22,0.4)]">
              <MoveHorizontal className="h-4 w-4" />
            </span>
          </div>
        </div>
      </div>

      {/* Accessible keyboard & mobile slider fallback */}
      <div className="flex items-center gap-3 px-2">
        <span className="text-[11px] font-semibold text-[#7A6F62]">Before</span>
        <input
          type="range"
          min="4"
          max="96"
          value={Math.round(position)}
          onChange={(event) => setPosition(Number(event.target.value))}
          aria-label="Compare before and after image enhancement"
          className="craft-slider flex-1"
        />
        <span className="text-[11px] font-semibold text-[#1F3B34]">After</span>
      </div>
    </motion.div>
  );
}
