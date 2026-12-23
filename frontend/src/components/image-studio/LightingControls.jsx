import { Sun } from 'lucide-react';

/**
 * Subtle studio lighting adjustments preserving real artisan product colors.
 */
export function LightingControls({ value, onChange, onReset, disabled = false }) {
  const controls = [
    { key: 'brightness', label: 'Brightness', min: 80, max: 120, suffix: '%' },
    { key: 'contrast', label: 'Contrast', min: 80, max: 120, suffix: '%' },
    { key: 'highlights', label: 'Highlights', min: -30, max: 30, suffix: '' },
    { key: 'shadows', label: 'Shadows', min: -30, max: 30, suffix: '' },
    { key: 'warmth', label: 'Warmth', min: 0, max: 40, suffix: '%' },
  ];

  return (
    <div className="space-y-3 border-t border-[#EFE8DC] pt-4">
      <div className="flex items-center justify-between gap-2">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
          <Sun className="h-3.5 w-3.5 text-[#A67B3E]" aria-hidden="true" />
          Lighting Enhancement
        </p>
        <button
          type="button"
          disabled={disabled}
          onClick={onReset}
          className="text-[11px] font-semibold text-[#963E1F] hover:underline disabled:opacity-50 cursor-pointer"
        >
          Reset
        </button>
      </div>

      <div className="space-y-2.5 text-xs">
        {controls.map((item) => {
          const val = value[item.key] ?? 0;
          return (
            <label key={item.key} className="block">
              <div className="mb-1 flex justify-between text-[#52493F]">
                <span>{item.label}</span>
                <span className="font-mono font-semibold text-[#1E1A16]">
                  {item.min < 0 && val > 0 ? `+${val}` : val}
                  {item.suffix}
                </span>
              </div>
              <input
                type="range"
                min={item.min}
                max={item.max}
                value={val}
                disabled={disabled}
                onChange={(e) =>
                  onChange({ ...value, [item.key]: Number(e.target.value) })
                }
                className="craft-slider w-full"
              />
            </label>
          );
        })}
      </div>
    </div>
  );
}
