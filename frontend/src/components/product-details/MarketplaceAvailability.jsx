import { Building2, Check, Globe, Landmark, MessageCircleHeart } from 'lucide-react';
import { AVAILABILITY_CHANNELS } from '../../data/dummyData';
import { cn } from '../../utils/cn';

const ICONS = { Building2, Landmark, Globe, MessageCircleHeart };

export function MarketplaceAvailability({ availableFor }) {
  return (
    <section
      aria-labelledby="available-for-heading"
      className="flex h-full flex-col rounded-[24px] border border-[#E8E0D4] bg-white p-6 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_14px_34px_-22px_rgba(30,26,22,0.12)]"
    >
      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7D5B26]">
        Channels
      </p>
      <h3
        id="available-for-heading"
        className="mt-1 font-display text-2xl font-medium text-[#1E1A16]"
      >
        Available For
      </h3>

      <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
        {AVAILABILITY_CHANNELS.map((channel) => {
          const Icon = ICONS[channel.icon] || Globe;
          const active = availableFor.includes(channel.id);

          return (
            <div
              key={channel.id}
              className={cn(
                'flex items-start gap-3 rounded-2xl border p-3.5',
                active
                  ? 'border-[#1F3B34]/45 bg-[#F1F6F4]'
                  : 'border-[#EFE7DB] bg-[#FAF7F2]/60 opacity-65'
              )}
            >
              <span
                className={cn(
                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
                  active ? 'bg-[#1F3B34] text-white' : 'bg-white text-[#7A6F62]'
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center justify-between gap-1 text-xs font-semibold text-[#1E1A16]">
                  <span className="truncate">{channel.label}</span>
                  {active && <Check className="h-3.5 w-3.5 shrink-0 text-[#1F3B34]" strokeWidth={2.5} aria-hidden="true" />}
                </p>
                <p className="mt-0.5 text-[11px] text-[#7A6F62]">{channel.note}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
