import { Check } from 'lucide-react';
import { STUDIO_PRESETS } from '../../utils/studioHandoff';
import { useLanguage } from '../../hooks/useLanguage';
import { cn } from '../../utils/cn';

/**
 * 5 studio presentation backdrops rendered client-side around the product photo.
 */
export function StudioPresetPicker({ value, onChange }) {
  const { t } = useLanguage();

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
          {t('aiStudio.studioBackdrop', {}, 'Studio Backdrop')}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
        {STUDIO_PRESETS.map((preset) => {
          const active = value === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onChange?.(preset.id)}
              className={cn(
                'flex items-center gap-3 rounded-2xl border p-2.5 text-left transition cursor-pointer',
                active
                  ? 'border-[#B8502C] bg-[#FCF4F0] shadow-[0_8px_20px_-14px_rgba(184,80,44,0.45)]'
                  : 'border-[#EFE7DB] bg-[#FAF7F2]/60 hover:border-[#D7CCB9] hover:bg-white'
              )}
            >
              <span
                className="h-9 w-9 shrink-0 rounded-xl border border-black/10"
                style={{ background: preset.bgCss }}
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-semibold text-[#1E1A16]">
                  {preset.name}
                </span>
                <span className="block truncate text-[10.5px] text-[#7A6F62]">
                  {preset.subtitle}
                </span>
              </span>
              {active && (
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#B8502C] text-white">
                  <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
