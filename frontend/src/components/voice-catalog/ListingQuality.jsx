import { Check } from 'lucide-react';

const CHECKS = [
  'Product information',
  'Material identified',
  'Craft technique',
  'Description quality',
  'Marketplace readiness',
];

/**
 * Subtle listing quality breakdown — clearly marked as demo/illustrative AI output.
 */
export function ListingQuality({ score = 92 }) {
  return (
    <div className="rounded-[20px] border border-[#DCE6E1] bg-[#F6FAF8] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1F3B34]">
            Listing Quality
          </p>
          <p className="mt-0.5 text-[11px] text-[#52493F]">
            Demo / illustrative AI output — review before publishing.
          </p>
        </div>
        <span className="font-display text-2xl font-medium tracking-[-0.02em] text-[#1F3B34]">
          {score}%
        </span>
      </div>

      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#DCE6E1]">
        <div
          style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
          className="h-full rounded-full bg-[#1F3B34] transition-all duration-500"
        />
      </div>

      <ul className="mt-4 grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
        {CHECKS.map((item) => (
          <li
            key={item}
            className="flex items-center gap-2 text-xs font-medium text-[#1E1A16]"
          >
            <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#1F3B34] text-white">
              <Check className="h-2.5 w-2.5" strokeWidth={3} aria-hidden="true" />
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
