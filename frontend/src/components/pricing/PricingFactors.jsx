import { Award, Clock, Compass, Layers, Sparkles } from 'lucide-react';
import { PRICING_FACTORS } from '../../data/dummyData';
import { cn } from '../../utils/cn';

const ICON_MAP = { Layers, Sparkles, Clock, Award, Compass };

const TONES = {
  terracotta: {
    icon: 'bg-[#F7E6DE] text-[#B8502C]',
    badge: 'bg-[#F7E6DE] text-[#963E1F]',
  },
  zari: {
    icon: 'bg-[#F4EBD9] text-[#7D5B26]',
    badge: 'bg-[#F4EBD9] text-[#7D5B26]',
  },
  forest: {
    icon: 'bg-[#E2ECE8] text-[#1F3B34]',
    badge: 'bg-[#E2ECE8] text-[#1F3B34]',
  },
};

export function PricingFactors() {
  return (
    <section
      aria-labelledby="pricing-factors-heading"
      className="rounded-[24px] border border-[#E8E0D4] bg-white p-5 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_14px_34px_-22px_rgba(30,26,22,0.12)] sm:p-6"
    >
      <div className="mb-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B8502C]">
          Transparency
        </p>
        <h3
          id="pricing-factors-heading"
          className="mt-0.5 font-display text-xl font-medium text-[#1E1A16] sm:text-[22px]"
        >
          What influenced this recommendation?
        </h3>
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {PRICING_FACTORS.map((factor) => {
          const Icon = ICON_MAP[factor.icon] || Sparkles;
          const theme = TONES[factor.tone] || TONES.zari;

          return (
            <article
              key={factor.id}
              className="flex h-full flex-col rounded-2xl border border-[#EFE7DB] bg-[#FAF7F2]/65 p-4 transition hover:border-[#D7CCB9] hover:bg-white"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
                    theme.icon
                  )}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
                </span>
              </div>

              <h4 className="mt-3 text-sm font-semibold text-[#1E1A16]">{factor.title}</h4>
              <span
                className={cn(
                  'mt-1.5 inline-flex w-fit rounded-full px-2 py-0.5 text-[10px] font-semibold',
                  theme.badge
                )}
              >
                {factor.impact}
              </span>
              <p className="mt-2 text-xs leading-relaxed text-[#52493F]">
                {factor.description}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
