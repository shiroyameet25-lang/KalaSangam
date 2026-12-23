import {
  ArrowUpRight,
  Boxes,
  CheckCircle2,
  Clock,
  Compass,
  Eye,
  Handshake,
  IndianRupee,
  Package,
  ShoppingBag,
  Store,
} from 'lucide-react';
import { AnimatedCounter } from '../common/AnimatedCounter';
import { formatINR } from '../../utils/formatters';
import { cn } from '../../utils/cn';

const ICON_MAP = {
  Package,
  Store,
  Eye,
  Compass,
  Boxes,
  ShoppingBag,
  Clock,
  CheckCircle2,
  Handshake,
  IndianRupee,
};

const TONE_MAP = {
  terracotta: 'bg-[#F7E6DE] text-[#B8502C] border-[#EBCAB9]',
  forest: 'bg-[#E2ECE8] text-[#1F3B34] border-[#C5D8D0]',
  zari: 'bg-[#F4EBD9] text-[#7D5B26] border-[#E5D3B0]',
  neutral: 'bg-[#F2ECE1] text-[#52493F] border-[#E3D9C8]',
};

export function StatOverviewCard({ stat }) {
  const Icon = ICON_MAP[stat.icon] || Package;

  return (
    <article className="group flex h-full flex-col justify-between rounded-[22px] border border-[#E8E0D4] bg-white p-5 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_14px_32px_-22px_rgba(30,26,22,0.12)] transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#D7CCB9] hover:shadow-[0_22px_44px_-20px_rgba(30,26,22,0.16)] sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <span
          className={cn(
            'flex h-11 w-11 items-center justify-center rounded-2xl border transition-transform duration-300 group-hover:scale-105',
            TONE_MAP[stat.tone] || TONE_MAP.neutral
          )}
        >
          <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
        </span>

        {stat.trend ? (
          <span className="inline-flex items-center gap-0.5 rounded-full bg-[#E2ECE8]/80 px-2.5 py-1 text-[11px] font-semibold text-[#1F3B34]">
            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            {stat.trend}
          </span>
        ) : null}
      </div>

      <div className="mt-5">
        <p className="text-[13px] font-medium text-[#7A6F62]">{stat.label}</p>
        <p className="mt-1 font-display text-3xl font-medium tracking-[-0.03em] text-[#1E1A16] sm:text-[34px]">
          {stat.currency ? (
            formatINR(stat.value)
          ) : (
            <AnimatedCounter value={stat.value} suffix={stat.suffix || ''} />
          )}
        </p>
        <p className="mt-1 text-xs text-[#7A6F62]">{stat.subtext}</p>
      </div>
    </article>
  );
}
