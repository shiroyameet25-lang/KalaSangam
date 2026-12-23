import { Link } from 'react-router-dom';
import { ArrowUpRight, Flame, Leaf, Sparkles } from 'lucide-react';
import { cn } from '../../utils/cn';

const ICON_MAP = {
  Flame,
  Sparkles,
  Leaf,
};

const TONE_MAP = {
  terracotta: {
    icon: 'bg-[#F7E6DE] text-[#B8502C]',
    badge: 'text-[#963E1F] bg-[#F7E6DE]',
  },
  forest: {
    icon: 'bg-[#E2ECE8] text-[#1F3B34]',
    badge: 'text-[#1F3B34] bg-[#E2ECE8]',
  },
  zari: {
    icon: 'bg-[#F4EBD9] text-[#7D5B26]',
    badge: 'text-[#7D5B26] bg-[#F4EBD9]',
  },
};

export function OpportunityCard({ opportunity }) {
  const Icon = ICON_MAP[opportunity.icon] || Flame;
  const theme = TONE_MAP[opportunity.tone] || TONE_MAP.terracotta;

  return (
    <Link
      to={opportunity.to}
      className="group flex h-full flex-col rounded-[22px] border border-[#E8E0D4] bg-white p-5 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_14px_32px_-22px_rgba(30,26,22,0.12)] transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#D7CCB9] hover:shadow-[0_22px_44px_-20px_rgba(30,26,22,0.16)]"
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={cn(
            'flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105',
            theme.icon
          )}
        >
          <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
        </span>

        <span
          className={cn(
            'inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em]',
            theme.badge
          )}
        >
          {opportunity.badge}
        </span>
      </div>

      <h3 className="mt-4 font-display text-[20px] font-medium leading-snug tracking-[-0.015em] text-[#1E1A16] transition-colors group-hover:text-[#963E1F]">
        {opportunity.title}
      </h3>
      <p className="mt-1.5 text-[14px] leading-relaxed text-[#52493F]">
        {opportunity.subtitle}
      </p>

      <div className="mt-auto pt-4">
        <div className="flex items-center justify-between border-t border-[#F2ECE1] pt-3.5 text-xs font-semibold text-[#1E1A16]">
          <span className="text-[#7A6F62]">{opportunity.buyers}</span>
          <span className="inline-flex items-center gap-1 text-[#B8502C] transition-transform group-hover:translate-x-0.5">
            Explore
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
}
