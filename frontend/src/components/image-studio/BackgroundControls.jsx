import { Check, Lock, Sparkles } from 'lucide-react';
import { BACKGROUND_OPTIONS } from '../../data/dummyData';
import { cn } from '../../utils/cn';

function SwatchPreview({ type }) {
  if (type === 'white') {
    return (
      <span className="h-8 w-8 shrink-0 rounded-xl border border-[#DFD6C7] bg-white shadow-inner" />
    );
  }
  if (type === 'neutral') {
    return (
      <span className="h-8 w-8 shrink-0 rounded-xl border border-[#DFD6C7] bg-gradient-to-br from-[#F5EFE5] to-[#E9DFCE]" />
    );
  }
  if (type === 'transparent') {
    return (
      <span
        className="h-8 w-8 shrink-0 rounded-xl border border-[#DFD6C7]"
        style={{
          backgroundImage:
            'linear-gradient(45deg, #e5dfd5 25%, transparent 25%), linear-gradient(-45deg, #e5dfd5 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e5dfd5 75%), linear-gradient(-45deg, transparent 75%, #e5dfd5 75%)',
          backgroundSize: '8px 8px',
          backgroundPosition: '0 0, 0 4px, 4px -4px, -4px 0',
        }}
      />
    );
  }
  if (type === 'custom') {
    return (
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-dashed border-[#CBBBA0] bg-[#FAF7F2] text-[#7A6F62]">
        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
    );
  }
  // original
  return (
    <span className="h-8 w-8 shrink-0 rounded-xl border border-[#D7CCB9] bg-gradient-to-tr from-[#C9A889] via-[#E5D5C0] to-[#B89A78]" />
  );
}

/**
 * Visual background studio selector using calm tactile swatch cards.
 */
export function BackgroundControls({ selected, onSelect, disabled }) {
  return (
    <section className="rounded-[24px] border border-[#E8E0D4] bg-white p-5 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_14px_34px_-22px_rgba(30,26,22,0.12)]">
      <div className="mb-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1F3B34]">
          Studio Backdrop
        </p>
        <h2 className="mt-0.5 font-display text-xl font-medium text-[#1E1A16]">
          Background
        </h2>
      </div>

      <div className="space-y-2">
        {BACKGROUND_OPTIONS.map((option) => {
          const active = selected === option.id;
          const isDisabled = option.disabled || disabled;

          return (
            <button
              key={option.id}
              type="button"
              onClick={() => !option.disabled && onSelect(option.id)}
              disabled={isDisabled}
              aria-pressed={active}
              className={cn(
                'flex w-full items-center gap-3 rounded-2xl border p-2.5 text-left transition-all duration-200',
                option.disabled
                  ? 'cursor-not-allowed border-dashed border-[#E2D8C7] bg-[#FAF7F2]/60 opacity-75'
                  : 'cursor-pointer',
                active &&
                  !option.disabled &&
                  'border-[#1F3B34] bg-[#F1F6F4] shadow-[0_8px_20px_-14px_rgba(31,59,52,0.3)]',
                !active &&
                  !option.disabled &&
                  'border-[#EFE7DB] bg-[#FAF7F2]/50 hover:border-[#D7CCB9] hover:bg-white'
              )}
            >
              <SwatchPreview type={option.swatch} />

              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold text-[#1E1A16]">
                  {option.label}
                </p>
                <p className="truncate text-[11px] text-[#7A6F62]">
                  {option.description}
                </p>
              </div>

              {option.disabled ? (
                <Lock className="h-3.5 w-3.5 shrink-0 text-[#9C9182]" aria-hidden="true" />
              ) : active ? (
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1F3B34] text-white">
                  <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </section>
  );
}
