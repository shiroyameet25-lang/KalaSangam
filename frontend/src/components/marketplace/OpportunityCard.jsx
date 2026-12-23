import { ArrowRight, Flame, Layers, Leaf, Users } from 'lucide-react';
import { cn } from '../../utils/cn';

const ICON_MAP = { Layers, Flame, Leaf };

const TONES = {
  terracotta: {
    icon: 'bg-[#F7E6DE] text-[#B8502C]',
    badge: 'bg-[#F7E6DE] text-[#963E1F]',
    border: 'hover:border-[#EBCAB9]',
  },
  zari: {
    icon: 'bg-[#F4EBD9] text-[#7D5B26]',
    badge: 'bg-[#F4EBD9] text-[#7D5B26]',
    border: 'hover:border-[#E5D3B0]',
  },
  forest: {
    icon: 'bg-[#E2ECE8] text-[#1F3B34]',
    badge: 'bg-[#E2ECE8] text-[#1F3B34]',
    border: 'hover:border-[#C5D8D0]',
  },
};

export function OpportunityCard({ opportunity, onExplore }) {
  const Icon = ICON_MAP[opportunity.icon] || Flame;
  const theme = TONES[opportunity.tone] || TONES.terracotta;

  return (
    <article
      className={cn(
        'group flex h-full flex-col rounded-[24px] border border-[#E8E0D4] bg-white p-6 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_16px_38px_-22px_rgba(30,26,22,0.12)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_24px_48px_-20px_rgba(30,26,22,0.17)]',
        theme.border
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={cn(
            'flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105',
            theme.icon
          )}
        >
          <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
        </span>

        <span
          className={cn(
            'rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em]',
            theme.badge
          )}
        >
          {opportunity.interestLevel}
        </span>
      </div>

      <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
        {opportunity.category}
      </p>
      <h3 className="mt-1 font-display text-[22px] font-medium leading-snug tracking-[-0.02em] text-[#1E1A16]">
        {opportunity.title}
      </h3>
      <p className="mt-1.5 text-sm leading-relaxed text-[#52493F]">
        {opportunity.description}
      </p>

      <div className="mt-auto pt-5">
        <div className="flex items-center justify-between gap-3 border-t border-[#F2ECE1] pt-4">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7A6F62]">
            <Users className="h-3.5 w-3.5 text-[#1F3B34]" aria-hidden="true" />
            {opportunity.buyersCount}
          </span>

          <button
            type="button"
            onClick={() => onExplore?.(opportunity.category)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#B8502C] transition hover:text-[#963E1F] cursor-pointer"
          >
            <span>Explore Opportunity</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
