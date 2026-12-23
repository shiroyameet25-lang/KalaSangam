import { Building2, Check, Globe, Landmark, MessageCircleHeart } from 'lucide-react';
import { FormSection } from './FormSection';
import { MARKETPLACE_CHANNELS } from '../../data/dummyData';
import { cn } from '../../utils/cn';

const ICON_MAP = {
  Landmark,
  Building2,
  Globe,
  MessageCircleHeart,
};

export function MarketplaceSelector({ selected, onToggle }) {
  return (
    <FormSection
      id="section-marketplaces"
      eyebrow="Distribution"
      title="Where do you want to sell?"
      description="Choose one or more sales channels. We’ll tailor your catalog format for each."
      action={
        <span className="rounded-full bg-[#E2ECE8] px-3 py-1 text-xs font-semibold text-[#1F3B34]">
          {selected.length} selected
        </span>
      }
    >
      <div className="grid gap-3.5 sm:grid-cols-2">
        {MARKETPLACE_CHANNELS.map((channel) => {
          const Icon = ICON_MAP[channel.icon] || Globe;
          const isSelected = selected.includes(channel.id);

          return (
            <button
              key={channel.id}
              type="button"
              onClick={() => onToggle(channel.id)}
              aria-pressed={isSelected}
              className={cn(
                'group relative flex items-start gap-3.5 rounded-[20px] border p-4 text-left transition-all duration-200 cursor-pointer',
                isSelected
                  ? 'border-[#1F3B34] bg-[#F1F6F4] shadow-[0_12px_26px_-16px_rgba(31,59,52,0.3)]'
                  : 'border-[#E8E0D4] bg-[#FAF7F2]/60 hover:border-[#D7CCB9] hover:bg-white'
              )}
            >
              <span
                className={cn(
                  'flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-colors',
                  isSelected
                    ? 'bg-[#1F3B34] text-white'
                    : 'border border-[#E8E0D4] bg-white text-[#52493F] group-hover:text-[#1E1A16]'
                )}
              >
                <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
              </span>

              <div className="min-w-0 flex-1 pr-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[15px] font-semibold text-[#1E1A16]">
                    {channel.title}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#52493F]">
                  {channel.description}
                </p>
                <span
                  className={cn(
                    'mt-2 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em]',
                    isSelected
                      ? 'bg-[#1F3B34]/12 text-[#1F3B34]'
                      : 'bg-[#F2ECE1] text-[#7A6F62]'
                  )}
                >
                  {channel.tag}
                </span>
              </div>

              <span
                aria-hidden="true"
                className={cn(
                  'absolute right-3.5 top-3.5 flex h-5 w-5 items-center justify-center rounded-full border transition-all',
                  isSelected
                    ? 'border-[#1F3B34] bg-[#1F3B34] text-white scale-100'
                    : 'border-[#D7CCB9] bg-white scale-95'
                )}
              >
                {isSelected && <Check className="h-3 w-3" strokeWidth={3} />}
              </span>
            </button>
          );
        })}
      </div>
    </FormSection>
  );
}
