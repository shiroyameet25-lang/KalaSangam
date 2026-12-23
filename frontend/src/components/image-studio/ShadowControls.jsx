import { Layers } from 'lucide-react';

/**
 * Shape-following Natural Shadow controls generated from the actual product
 * silhouette alpha mask — never a rectangular box shadow.
 */
export function ShadowControls({ value, onChange, disabled = false }) {
  const sliders = [
    { key: 'opacity', label: 'Opacity', min: 5, max: 90, suffix: '%' },
    { key: 'blur', label: 'Blur', min: 0, max: 100, suffix: '%' },
    { key: 'distance', label: 'Distance', min: 0, max: 100, suffix: '%' },
    { key: 'direction', label: 'Direction', min: 0, max: 360, suffix: '°' },
    { key: 'softness', label: 'Softness', min: 0, max: 100, suffix: '%' },
    { key: 'size', label: 'Size', min: 75, max: 125, suffix: '%' },
  ];

  return (
    <div className="space-y-3 border-t border-[#EFE8DC] pt-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
            <Layers className="h-3.5 w-3.5 text-[#1F3B34]" aria-hidden="true" />
            Natural Shadow
          </p>
          <p className="mt-0.5 text-[10px] text-[#8B8071]">
            Cast from product silhouette mask
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={value.enabled}
          disabled={disabled}
          onClick={() => onChange({ ...value, enabled: !value.enabled })}
          className={`relative h-6 w-11 rounded-full transition-colors cursor-pointer disabled:opacity-50 ${
            value.enabled ? 'bg-[#1F3B34]' : 'bg-[#D7CCB9]'
          }`}
        >
          <span
            className={`block h-4.5 w-4.5 rounded-full bg-white shadow transition-transform ${
              value.enabled ? 'translate-x-5.5' : 'translate-x-0.5'
            }`}
          />
        </button>
      </div>

      {value.enabled && (
        <div className="space-y-2.5 text-xs">
          {sliders.map((item) => (
            <label key={item.key} className="block">
              <div className="mb-1 flex justify-between text-[#52493F]">
                <span>{item.label}</span>
                <span className="font-mono font-semibold text-[#1E1A16]">
                  {value[item.key] ?? 0}{item.suffix}
                </span>
              </div>
              <input
                type="range"
                min={item.min}
                max={item.max}
                value={value[item.key] ?? 0}
                disabled={disabled}
                onChange={(e) =>
                  onChange({ ...value, [item.key]: Number(e.target.value) })
                }
                className="craft-slider w-full"
              />
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
