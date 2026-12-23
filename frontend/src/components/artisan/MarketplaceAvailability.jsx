import {
  Building2,
  Check,
  FileCheck2,
  Globe,
  Hand,
  IndianRupee,
  Landmark,
  MessageCircleHeart,
  ShieldCheck,
} from 'lucide-react';
import { AVAILABILITY_CHANNELS, BUYER_TRUST_POINTS } from '../../data/dummyData';
import { cn } from '../../utils/cn';

const CHANNEL_ICONS = { Building2, Landmark, Globe, MessageCircleHeart };
const TRUST_ICONS = { Hand, FileCheck2, IndianRupee, ShieldCheck };

export function MarketplaceAvailability({ channels }) {
  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-7">
      {/* Where This Artisan Sells */}
      <section
        aria-labelledby="where-sells-heading"
        className="rounded-[24px] border border-[#E8E0D4] bg-white p-6 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04)] lg:col-span-6"
      >
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1F3B34]">
          Market Presence
        </p>
        <h2
          id="where-sells-heading"
          className="mt-1 font-display text-2xl font-medium text-[#1E1A16]"
        >
          Where This Artisan Sells
        </h2>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {AVAILABILITY_CHANNELS.map((channel) => {
            const Icon = CHANNEL_ICONS[channel.icon] || Globe;
            const active = channels.includes(channel.id);
            const label =
              channel.id === 'direct' ? 'Direct Buyers' : channel.label;

            return (
              <div
                key={channel.id}
                className={cn(
                  'flex items-start gap-3 rounded-2xl border p-4',
                  active
                    ? 'border-[#1F3B34]/45 bg-[#F1F6F4]'
                    : 'border-[#EFE7DB] bg-[#FAF7F2]/60 opacity-65'
                )}
              >
                <span
                  className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                    active ? 'bg-[#1F3B34] text-white' : 'bg-white text-[#7A6F62]'
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center justify-between gap-1 text-sm font-semibold text-[#1E1A16]">
                    <span className="truncate">{label}</span>
                    {active && (
                      <Check
                        className="h-4 w-4 shrink-0 text-[#1F3B34]"
                        strokeWidth={2.5}
                        aria-hidden="true"
                      />
                    )}
                  </p>
                  <p className="mt-0.5 text-xs text-[#7A6F62]">{channel.note}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Why Buyers Choose This Artisan (no fake ratings or testimonials) */}
      <section
        aria-labelledby="buyer-trust-heading"
        className="rounded-[24px] border border-[#E8E0D4] bg-white p-6 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04)] lg:col-span-6"
      >
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7D5B26]">
          Buyer Confidence
        </p>
        <h2
          id="buyer-trust-heading"
          className="mt-1 font-display text-2xl font-medium text-[#1E1A16]"
        >
          Why Buyers Choose This Artisan
        </h2>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {BUYER_TRUST_POINTS.map((point) => {
            const Icon = TRUST_ICONS[point.icon] || ShieldCheck;
            return (
              <div
                key={point.id}
                className="rounded-2xl border border-[#EFE7DB] bg-[#FAF7F2]/70 p-4"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#B8502C] shadow-sm">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <h3 className="mt-3 text-sm font-semibold text-[#1E1A16]">
                  {point.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#52493F]">
                  {point.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
