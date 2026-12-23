import { useRef, useState } from 'react';
import { buildLightingFilter, getCanvasPlacement } from '../../utils/studioHandoff';
import { cn } from '../../utils/cn';

/**
 * Layered product photography canvas:
 *   1. Studio backdrop preset (or transparent checkerboard)
 *   2. REAL silhouette shadow rendered from the isolated product alpha mask
 *   3. Isolated draggable / scalable / rotatable / lighting-adjusted product cutout
 */
export function StudioCanvas({
  viewMode = 'studio',
  imageSrc,
  cutoutSrc,
  maskSrc,
  preset,
  format,
  transform,
  shadow,
  lighting,
  onTransformChange,
}) {
  const stageRef = useRef(null);
  const dragRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const aspectRatio = `${format.w} / ${format.h}`;
  const isStudio = viewMode === 'studio';
  const canDrag = Boolean((cutoutSrc || imageSrc) && isStudio && onTransformChange);

  const { centerXPercent, centerYPercent, scale, rotation } = getCanvasPlacement(transform);
  const imgFilter = isStudio ? buildLightingFilter(lighting) : undefined;
  const activeProductSrc = isStudio && cutoutSrc ? cutoutSrc : imageSrc;

  // Silhouette shadow vector from light direction & distance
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

  const handlePointerDown = (event) => {
    if (!canDrag || !stageRef.current) return;
    event.preventDefault();
    const rect = stageRef.current.getBoundingClientRect();
    dragRef.current = {
      pointerId: event.pointerId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startX: transform.x,
      startY: transform.y,
      rectW: rect.width,
      rectH: rect.height,
    };
    setIsDragging(true);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handlePointerMove = (event) => {
    const drag = dragRef.current;
    if (!drag || !onTransformChange) return;
    const dxPct = ((event.clientX - drag.startClientX) / drag.rectW) * 100;
    const dyPct = ((event.clientY - drag.startClientY) / drag.rectH) * 100;
    const nextX = Math.max(-100, Math.min(100, Math.round(drag.startX + dxPct / 0.4)));
    const nextY = Math.max(-100, Math.min(100, Math.round(drag.startY + dyPct / 0.4)));
    onTransformChange({ ...transform, x: nextX, y: nextY });
  };

  const handlePointerUp = () => {
    dragRef.current = null;
    setIsDragging(false);
  };

  const handleWheel = (event) => {
    if (!canDrag || !onTransformChange) return;
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    const delta = event.deltaY < 0 ? 0.06 : -0.06;
    const nextScale = Math.max(0.5, Math.min(2.0, Number((scale + delta).toFixed(2))));
    onTransformChange({ ...transform, scale: nextScale });
  };

  return (
    <div
      ref={stageRef}
      onWheel={handleWheel}
      style={{
        aspectRatio,
        ...(isStudio ? { background: preset.bgCss } : { background: '#F2ECE1' }),
      }}
      className={cn(
        'relative mx-auto w-full max-w-[540px] overflow-hidden rounded-[22px] border shadow-[0_20px_52px_-24px_rgba(30,26,22,0.2)] transition-colors duration-300',
        preset.dark && isStudio ? 'border-[#3A3027]' : 'border-[#E5DCCD]'
      )}
    >
      {/* Layer 1: Subtle woven grid texture (Premium Artisan Studio only) */}
      {isStudio && preset.texture && !preset.transparent && (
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

      {/* Layer 2: REAL Silhouette Shadow derived from product alpha mask */}
      {isStudio && shadow.enabled && maskSrc && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute flex items-center justify-center select-none"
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
            className="max-h-full max-w-full object-contain select-none"
          />
        </div>
      )}

      {/* Layer 3: Isolated draggable product cutout */}
      {isStudio ? (
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          role="application"
          aria-label="Draggable product photo"
          style={{
            left: `${centerXPercent}%`,
            top: `${centerYPercent}%`,
            width: `${78 * scale}%`,
            height: `${78 * scale}%`,
            transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
          }}
          className={cn(
            'absolute z-10 flex touch-none items-center justify-center select-none',
            isDragging ? 'cursor-grabbing' : canDrag ? 'cursor-grab' : ''
          )}
        >
          <img
            src={activeProductSrc}
            alt={`Isolated product on ${preset.name} backdrop`}
            draggable={false}
            style={{ filter: imgFilter }}
            className="pointer-events-none max-h-full max-w-full object-contain select-none"
          />
        </div>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center p-4">
          <img
            src={imageSrc}
            alt="Original uploaded product photo"
            draggable={false}
            className="max-h-full max-w-full object-contain select-none"
          />
        </div>
      )}

      <span className="pointer-events-none absolute bottom-3 left-3 z-20 rounded-full bg-[#1E1A16]/75 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#FAF7F2] backdrop-blur-sm">
        {isStudio ? preset.name : 'Original Photo'} · {format.ratioLabel}
      </span>

      {canDrag && (
        <span className="pointer-events-none absolute right-3 top-3 z-20 rounded-full bg-white/85 px-2.5 py-1 text-[10px] font-medium text-[#52493F] backdrop-blur-sm">
          {isDragging ? `X:${transform.x} Y:${transform.y}` : 'Drag to position · Ctrl+scroll zoom'}
        </span>
      )}
    </div>
  );
}
