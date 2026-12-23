import { Eye, Heart, Info, TrendingUp, Users } from 'lucide-react';
import { formatNumber } from '../../utils/formatters';

export function BuyerInterest({ interest }) {
  const items = [
    { label: 'Views', value: formatNumber(interest.views), icon: Eye, tone: 'text-[#1E1A16]' },
    { label: 'Saved', value: formatNumber(interest.saved), icon: Heart, tone: 'text-[#B8502C]' },
    { label: 'Potential Buyers', value: formatNumber(interest.buyers), icon: Users, tone: 'text-[#1F3B34]' },
  ];

  return (
    <section
      aria-labelledby="market-interest-heading"
      className="flex h-full flex-col rounded-[24px] border border-[#E8E0D4] bg-white p-6 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_14px_34px_-22px_rgba(30,26,22,0.12)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1F3B34]">
            Signals
          </p>
          <h3
            id="market-interest-heading"
            className="mt-1 font-display text-2xl font-medium text-[#1E1A16]"
          >
            Market Interest
          </h3>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#E2ECE8] px-3 py-1 text-xs font-semibold text-[#1F3B34]">
          <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
          {interest.level}
        </span>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-2.5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="rounded-2xl bg-[#FAF7F2] p-3 text-center">
              <Icon className={`mx-auto h-4 w-4 ${item.tone}`} aria-hidden="true" />
              <p className="mt-2 font-display text-xl font-medium tracking-[-0.02em] text-[#1E1A16]">
                {item.value}
              </p>
              <p className="mt-0.5 text-[10px] font-medium text-[#7A6F62]">{item.label}</p>
            </div>
          );
        })}
      </div>

      <p className="mt-auto pt-5 flex items-start gap-2 text-[11px] leading-relaxed text-[#7A6F62]">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B88B4A]" aria-hidden="true" />
        <span>
          Demo interest metrics shown until connected to live marketplace analytics.
        </span>
      </p>
    </section>
  );
}
