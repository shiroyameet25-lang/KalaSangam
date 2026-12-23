import { Crosshair, Move, RotateCcw } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';

/**
 * Position, Scale & Rotation editor bound directly to StudioCanvas and HTML5 Canvas export.
 */
export function TransformControls({
  value,
  onChange,
  onCenter,
  onReset,
  disabled = false,
}) {
  const { t } = useLanguage();

  return (
    <div className="space-y-3.5 border-t border-[#EFE8DC] pt-4">
      <div className="flex items-center justify-between gap-2">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
          <Move className="h-3.5 w-3.5 text-[#B8502C]" aria-hidden="true" />
          {t('aiStudio.positionScale')}
        </p>
        <span className="text-[10px] text-[#7A6F62]">{t('aiStudio.dragHint')}</span>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          disabled={disabled}
          onClick={onCenter}
          className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-full border border-[#DFD5C5] bg-white px-3 text-[11.5px] font-semibold text-[#1E1A16] transition hover:border-[#1F3B34] disabled:opacity-50 cursor-pointer"
        >
          <Crosshair className="h-3.5 w-3.5 text-[#1F3B34]" aria-hidden="true" />
          {t('aiStudio.centerPhoto', {}, 'Center')}
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={onReset}
          className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-full border border-[#DFD5C5] bg-white px-3 text-[11.5px] font-semibold text-[#1E1A16] transition hover:border-[#B8502C] disabled:opacity-50 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5 text-[#B8502C]" aria-hidden="true" />
          {t('aiStudio.resetPosition')}
        </button>
      </div>

      <div className="space-y-3 text-xs">
        <label className="block">
          <div className="mb-1 flex justify-between text-[#52493F]">
            <span>{t('aiStudio.horizontalPos')}</span>
            <span className="font-mono font-semibold text-[#1E1A16]">
              {value.x > 0 ? `+${value.x}` : value.x}
            </span>
          </div>
          <input
            type="range"
            min="-100"
            max="100"
            step="1"
            value={value.x}
            disabled={disabled}
            onChange={(e) => onChange({ ...value, x: Number(e.target.value) })}
            className="craft-slider w-full"
          />
          <div className="mt-0.5 flex justify-between text-[10px] text-[#8B8071]">
            <span>-100</span>
            <span>0</span>
            <span>+100</span>
          </div>
        </label>

        <label className="block">
          <div className="mb-1 flex justify-between text-[#52493F]">
            <span>{t('aiStudio.verticalPos')}</span>
            <span className="font-mono font-semibold text-[#1E1A16]">
              {value.y > 0 ? `+${value.y}` : value.y}
            </span>
          </div>
          <input
            type="range"
            min="-100"
            max="100"
            step="1"
            value={value.y}
            disabled={disabled}
            onChange={(e) => onChange({ ...value, y: Number(e.target.value) })}
            className="craft-slider w-full"
          />
          <div className="mt-0.5 flex justify-between text-[10px] text-[#8B8071]">
            <span>-100</span>
            <span>0</span>
            <span>+100</span>
          </div>
        </label>

        <label className="block">
          <div className="mb-1 flex justify-between text-[#52493F]">
            <span>{t('aiStudio.scale')}</span>
            <span className="font-mono font-semibold text-[#1E1A16]">
              {Math.round(value.scale * 100)}%
            </span>
          </div>
          <input
            type="range"
            min="0.5"
            max="2"
            step="0.01"
            value={value.scale}
            disabled={disabled}
            onChange={(e) => onChange({ ...value, scale: Number(e.target.value) })}
            className="craft-slider w-full"
          />
          <div className="mt-0.5 flex justify-between text-[10px] text-[#8B8071]">
            <span>50%</span>
            <span>100%</span>
            <span>200%</span>
          </div>
        </label>

        <label className="block">
          <div className="mb-1 flex justify-between text-[#52493F]">
            <span>{t('aiStudio.rotation')}</span>
            <span className="font-mono font-semibold text-[#1E1A16]">{value.rotation}°</span>
          </div>
          <input
            type="range"
            min="-15"
            max="15"
            step="1"
            value={value.rotation}
            disabled={disabled}
            onChange={(e) => onChange({ ...value, rotation: Number(e.target.value) })}
            className="craft-slider w-full"
          />
          <div className="mt-0.5 flex justify-between text-[10px] text-[#8B8071]">
            <span>-15°</span>
            <span>0°</span>
            <span>+15°</span>
          </div>
        </label>
      </div>
    </div>
  );
}
