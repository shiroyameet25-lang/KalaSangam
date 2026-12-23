import { Crop } from 'lucide-react';
import { OUTPUT_FORMATS } from '../../utils/studioHandoff';
import { cn } from '../../utils/cn';

export function OutputFormatSelector({ value, onChange }) {
  return (
    <div className="space-y-3">
      <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
        <Crop className="h-3.5 w-3.5 text-[#1F3B34]" aria-hidden="true" />
        Output Format
      </p>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
        {OUTPUT_FORMATS.map((fmt) => {
          const active = value === fmt.id;
          return (
            <button
              key={fmt.id}
              type="button"
              onClick={() => onChange?.(fmt.id)}
              className={cn(
                'rounded-2xl border px-3 py-2.5 text-left transition cursor-pointer',
                active
                  ? 'border-[#1F3B34] bg-[#F2F7F4] text-[#1F3B34]'
                  : 'border-[#EFE7DB] bg-[#FAF7F2]/70 text-[#52493F] hover:border-[#D7CCB9] hover:bg-white'
              )}
            >
              <span className="block truncate text-xs font-semibold text-[#1E1A16]">
                {fmt.label}
              </span>
              <span className="mt-0.5 block font-mono text-[10.5px] font-medium text-[#7A6F62]">
                {fmt.ratioLabel}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
