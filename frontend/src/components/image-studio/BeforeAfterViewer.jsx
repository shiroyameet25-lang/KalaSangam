import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { MoveHorizontal } from 'lucide-react';
import { buildLightingFilter, getCanvasPlacement } from '../../utils/studioHandoff';
import { cn } from '../../utils/cn';

/**
 * Interactive Before / After comparison slider:
 *   LEFT:  Untouched original uploaded photo
 *   RIGHT: Isolated cutout + Studio backdrop + Silhouette shadow + Lighting
 */
export function BeforeAfterViewer({
  imageSrc,
  cutoutSrc,
  maskSrc,
  preset,
  format,
  transform,
  shadow,
  lighting,
}) {
  const containerRef = useRef(null);
  const [pos, setPos] = useState(50);
  const [dragging, setDragging] = useState(false);

  const aspectRatio = `${format.w} / ${format.h}`;
  const { centerXPercent, centerYPercent, scale, rotation } = getCanvasPlacement(transform);
  const imgFilter = buildLightingFilter(lighting);
  const afterSrc = cutoutSrc || imageSrc;

  const angleRad = (((Number(shadow.direction ?? 135) || 0) - 90) * Math.PI) / 180;
  const distPct = ((Number(shadow.distance ?? 28) || 0) / 100) * 14 * scale;
  const shadowOffsetX = Math.cos(angleRad) * distPct;
  const shadowOffsetY = Math.sin(angleRad) * distPct;
  const shadowScale = Math.max(0.75, Math.min(1.25, (Number(shadow.size ?? 100) || 100) / 100));
  const shadowBlurPx = Math.max(
    1,
    Math.round(
      ((Number(shadow.blur ?? 45) || 0) / 100) * 18 +
        ((Number(shadow.softness ?? 55) || 0) / 100) * 10
    )
  );
  const shadowOpacity = Math.max(
    0.04,
    Math.min(0.85, ((Number(shadow.opacity ?? 42) || 0) / 100) * (preset.dark ? 0.8 : 0.62))
  );

  const updatePos = (clientX) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPos(Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100)));
  };

  return (
    <div className="space-y-3">
      <div
        ref={containerRef}
        style={{ aspectRatio }}
        onPointerDown={(e) => {
          setDragging(true);
          updatePos(e.clientX);
          e.currentTarget.setPointerCapture?.(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (dragging) updatePos(e.clientX);
        }}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        className={cn(
          'relative mx-auto w-full max-w-[540px] touch-none select-none overflow-hidden rounded-[22px] border border-[#E5DCCD] shadow-[0_18px_46px_-22px_rgba(30,26,22,0.18)] cursor-ew-resize'
        )}
      >
        {/* RIGHT: Processed Studio Composition */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ background: preset.bgCss }}
        >
          {preset.texture && !preset.transparent && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(110,78,46,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(110,78,46,0.06) 1px, transparent 1px)',
                backgroundSize: '26px 26px',
              }}
            />
          )}

          {shadow.enabled && maskSrc && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute flex items-center justify-center"
              style={{
                left: `${centerXPercent + shadowOffsetX}%`,
                top: `${centerYPercent + shadowOffsetY}%`,
                width: `${78 * scale * shadowScale}%`,
                height: `${78 * scale * shadowScale}%`,
                transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
                opacity: shadowOpacity,
                filter: `blur(${shadowBlurPx}px)`,
              }}
            >
              <img
                src={maskSrc}
                alt=""
                draggable={false}
                className="max-h-full max-w-full object-contain"
              />
            </div>
          )}

          <div
            style={{
              left: `${centerXPercent}%`,
              top: `${centerYPercent}%`,
              width: `${78 * scale}%`,
              height: `${78 * scale}%`,
              transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
            }}
            className="absolute flex items-center justify-center"
          >
            <img
              src={afterSrc}
              alt="Processed studio preview of product"
              draggable={false}
              style={{ filter: imgFilter }}
              className="max-h-full max-w-full object-contain"
            />
          </div>
        </div>

        {/* LEFT: Original uploaded photo */}
        <div
          className="absolute inset-0 flex items-center justify-center overflow-hidden bg-[#F2ECE1] p-4"
          style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
        >
          <img
            src={imageSrc}
            alt="Original uploaded product photo"
            draggable={false}
            className="max-h-full max-w-full object-contain"
          />
        </div>

        <span className="pointer-events-none absolute left-3.5 top-3.5 z-20 rounded-full bg-[#1E1A16]/80 px-3 py-1 text-[11px] font-semibold text-[#FAF7F2] backdrop-blur-sm">
          Original
        </span>
        <span className="pointer-events-none absolute right-3.5 top-3.5 z-20 rounded-full bg-[#1F3B34]/90 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
          Studio Result
        </span>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 z-20 w-[2px] -translate-x-1/2 bg-white shadow-[0_0_12px_rgba(0,0,0,0.4)]"
          style={{ left: `${pos}%` }}
        >
          <motion.span
            animate={{ scale: dragging ? 1.12 : 1 }}
            transition={{ duration: 0.14 }}
            className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#B8502C] text-white shadow-lg"
          >
            <MoveHorizontal className="h-4 w-4" />
          </motion.span>
        </div>
      </div>

      <div className="mx-auto flex max-w-[540px] items-center gap-3 px-1">
        <span className="text-[11px] font-semibold text-[#52493F]">Original</span>
        <input
          type="range"
          min="0"
          max="100"
          value={Math.round(pos)}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label="Slide to compare Original and Studio Result"
          className="craft-slider flex-1"
        />
        <span className="text-[11px] font-semibold text-[#1F3B34]">Studio Result</span>
      </div>
    </div>
  );
}
