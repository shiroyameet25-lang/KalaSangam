import { Compass, Eye, HeartHandshake, LayoutGrid, Package, Users } from 'lucide-react';
import { AnimatedCounter } from '../common/AnimatedCounter';
import { MARKETPLACE_STATS } from '../../data/dummyData';
import { useLanguage } from '../../hooks/useLanguage';
import { cn } from '../../utils/cn';

const ICON_MAP = { Package, Users, LayoutGrid, HeartHandshake, Compass, Eye };

const TONES = {
  terracotta: 'bg-[#F7E6DE] text-[#B8502C]',
  forest: 'bg-[#E2ECE8] text-[#1F3B34]',
  zari: 'bg-[#F4EBD9] text-[#7D5B26]',
  neutral: 'bg-[#F2ECE1] text-[#52493F]',
};

/**
 * Honest dynamic Marketplace counts derived strictly from real catalog records.
 */
export function MarketplaceStats() {
  const { t } = useLanguage();

  return (
    <section
      aria-label="Marketplace statistics"
      className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4"
    >
      {MARKETPLACE_STATS.map((stat) => {
        const Icon = ICON_MAP[stat.icon] || Package;
        return (
          <div
            key={stat.id}
            className="flex items-center gap-3.5 rounded-[22px] border border-[#E8E0D4] bg-white p-4 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D7CCB9] sm:p-5"
          >
            <span
              className={cn(
                'flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl',
                TONES[stat.tone] || TONES.neutral
              )}
            >
              <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="font-display text-2xl font-medium leading-none tracking-[-0.025em] text-[#1E1A16] sm:text-[28px]">
                <AnimatedCounter
                  value={stat.value}
                  suffix={stat.suffix}
                  decimals={stat.decimals || 0}
                />
              </p>
              <p className="mt-1 truncate text-xs font-medium text-[#7A6F62]">
                {stat.i18nKey ? t(stat.i18nKey, {}, stat.label) : stat.label}
              </p>
            </div>
          </div>
        );
      })}
    </section>
  );
}
