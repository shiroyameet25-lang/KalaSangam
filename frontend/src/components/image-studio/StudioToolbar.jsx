import {
  FileImage,
  Maximize2,
  RotateCcw,
  RotateCw,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

/**
 * Clean editing toolbar and subtle image metadata strip beneath the studio canvas.
 */
export function StudioToolbar({
  imageMeta,
  zoom,
  onZoomIn,
  onZoomOut,
  onFit,
  onRotate,
  onReset,
  onReplace,
}) {
  const buttons = [
    { id: 'zoom-out', label: 'Zoom out', icon: ZoomOut, onClick: onZoomOut, disabled: zoom <= 0.6 },
    { id: 'zoom-in', label: 'Zoom in', icon: ZoomIn, onClick: onZoomIn, disabled: zoom >= 2 },
    { id: 'fit', label: 'Fit to frame', icon: Maximize2, onClick: onFit, text: 'Fit' },
    { id: 'rotate', label: 'Rotate 90 degrees', icon: RotateCw, onClick: onRotate },
    { id: 'reset', label: 'Reset view', icon: RotateCcw, onClick: onReset, text: 'Reset' },
  ];

  return (
    <div className="space-y-3">
      {/* Control Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E8E0D4] bg-white px-3 py-2 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04)]">
        <div className="flex flex-wrap items-center gap-1">
          {buttons.map((btn) => {
            const Icon = btn.icon;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={btn.onClick}
                disabled={btn.disabled}
                aria-label={btn.label}
                title={btn.label}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium text-[#52493F] transition hover:bg-[#F2ECE1] hover:text-[#1E1A16] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {btn.text && <span className="hidden sm:inline">{btn.text}</span>}
              </button>
            );
          })}
          <span className="ml-1 rounded-lg bg-[#FAF7F2] px-2 py-1 text-[11px] font-semibold text-[#7A6F62]">
            {Math.round(zoom * 100)}%
          </span>
        </div>

        <button
          type="button"
          onClick={onReplace}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#E2D8C7] bg-[#FAF7F2] px-3.5 text-xs font-semibold text-[#1E1A16] transition hover:border-[#B8502C] hover:text-[#B8502C] cursor-pointer"
        >
          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Change Photo</span>
        </button>
      </div>

      {/* Image Info Bar */}
      {imageMeta && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#EFE7DB] bg-[#FBF8F3] px-4 py-2.5 text-xs text-[#52493F]">
          <span className="inline-flex min-w-0 items-center gap-2 font-medium text-[#1E1A16]">
            <FileImage className="h-3.5 w-3.5 shrink-0 text-[#B8502C]" aria-hidden="true" />
            <span className="truncate max-w-[200px] sm:max-w-[260px]">{imageMeta.name}</span>
          </span>
          <div className="flex items-center gap-3 text-[11px] text-[#7A6F62]">
            <span>{imageMeta.resolution || 'Auto detected'}</span>
            <span aria-hidden="true">·</span>
            <span>{imageMeta.size || 'Local file'}</span>
          </div>
        </div>
      )}
    </div>
  );
}
