import { BadgeCheck, Sparkles } from 'lucide-react';
import { formatINR } from '../../utils/formatters';

export function ProductPrice({ price, suggestedMin, suggestedMax }) {
  return (
    <div className="rounded-[22px] border border-[#E7D6B6] bg-gradient-to-br from-[#FCF9F2] to-[#F5ECDB] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#7D5B26] border border-[#E5D3B0]">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          AI Suggested Price
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#E2ECE8] px-2.5 py-1 text-[10px] font-semibold text-[#1F3B34]">
          <BadgeCheck className="h-3 w-3" aria-hidden="true" />
          Marketplace Ready
        </span>
      </div>

      <p className="mt-3.5 font-display text-4xl font-medium tracking-[-0.03em] text-[#1E1A16] sm:text-[44px]">
        {formatINR(price)}
      </p>

      <p className="mt-1.5 text-sm font-medium text-[#52493F]">
        Suggested market range:{' '}
        <span className="font-semibold text-[#1E1A16]">
          {formatINR(suggestedMin)} – {formatINR(suggestedMax)}
        </span>
      </p>
      <p className="mt-1 text-[11px] text-[#7A6F62]">
        Demo price suggestion shown for preview — not live market data.
      </p>
    </div>
  );
}
