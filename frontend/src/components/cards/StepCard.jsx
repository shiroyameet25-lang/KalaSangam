import { Camera, Languages, Sparkles, Store } from 'lucide-react';
import { cn } from '../../utils/cn';

const ICON_MAP = {
  Camera,
  Sparkles,
  Languages,
  Store,
};

export function StepCard({ step, title, shortDesc, detail, iconName, isLast = false }) {
  const Icon = ICON_MAP[iconName] || Sparkles;

  return (
    <div className="group relative flex h-full flex-col rounded-[24px] border border-[#E8E0D4] bg-white p-6 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_16px_36px_-22px_rgba(30,26,22,0.12)] transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#D7CCB9] hover:shadow-[0_24px_48px_-20px_rgba(30,26,22,0.16)] sm:p-7">
      {/* Subtle connector line on desktop */}
      {!isLast && (
        <span
          aria-hidden="true"
          className="pointer-events-none hidden h-px w-6 bg-gradient-to-r from-[#D7CCB9] to-[#B88B4A]/50 lg:absolute lg:-right-6 lg:top-12 lg:block"
        />
      )}

      <div className="flex items-center justify-between gap-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E8E0D4] bg-[#FAF7F2] text-[#B8502C] transition-all duration-300 group-hover:scale-105 group-hover:border-[#EBCAB9] group-hover:bg-[#F7E6DE]">
          <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
        </span>
        <span className="font-display text-2xl font-medium tracking-[-0.03em] text-[#D7CCB9] transition-colors duration-300 group-hover:text-[#B88B4A]">
          {step}
        </span>
      </div>

      <h3 className="mt-6 font-display text-[22px] font-medium leading-snug tracking-[-0.02em] text-[#1E1A16]">
        {title}
      </h3>
      <p className="mt-2.5 text-[15px] leading-[1.65] text-[#52493F]">{shortDesc}</p>

      <div className="mt-auto pt-5">
        <p className={cn('border-t border-[#F2ECE1] pt-3.5 text-xs font-medium leading-relaxed text-[#7A6F62]')}>
          {detail}
        </p>
      </div>
    </div>
  );
}
