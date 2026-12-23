import {
  Droplets,
  Hand,
  PackageCheck,
  Scissors,
  Store,
} from 'lucide-react';
import { CRAFT_PROCESS_STEPS } from '../../data/dummyData';
import { StaggerGroup, StaggerItem } from '../common/MotionPrimitives';

const ICONS = { PackageCheck, Droplets, Hand, Scissors, Store };

/**
 * 5-step craft process timeline: horizontal on desktop, clean vertical on mobile.
 */
export function CraftTimeline() {
  return (
    <section
      aria-labelledby="craft-process-heading"
      className="rounded-[26px] border border-[#E8E0D4] bg-white p-6 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_14px_34px_-22px_rgba(30,26,22,0.12)] sm:p-8"
    >
      <div className="mb-7">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7D5B26]">
          How It Is Made
        </p>
        <h2
          id="craft-process-heading"
          className="mt-1 font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16] sm:text-[28px]"
        >
          Craft Process
        </h2>
      </div>

      <StaggerGroup stagger={0.08} className="relative grid gap-6 lg:grid-cols-5 lg:gap-4">
        {/* Horizontal connecting rail (desktop) */}
        <span
          aria-hidden="true"
          className="pointer-events-none hidden h-[2px] bg-gradient-to-r from-[#E8E0D4] via-[#B88B4A]/55 to-[#1F3B34]/45 lg:absolute lg:left-10 lg:right-10 lg:top-6 lg:block"
        />

        {CRAFT_PROCESS_STEPS.map((item, idx) => {
          const Icon = ICONS[item.icon] || Hand;
          const isLast = idx === CRAFT_PROCESS_STEPS.length - 1;

          return (
            <StaggerItem key={item.step} className="relative flex gap-4 lg:flex-col lg:items-center lg:text-center">
              {/* Vertical connecting line (mobile/tablet) */}
              {!isLast && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-[-24px] left-6 top-12 w-[2px] bg-[#EFE7DB] lg:hidden"
                />
              )}

              <span className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-white bg-[#FAF7F2] text-[#B8502C] shadow-[0_8px_20px_-8px_rgba(30,26,22,0.2)] ring-1 ring-[#E8E0D4]">
                <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
              </span>

              <div className="pt-0.5 lg:pt-2">
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#B88B4A]">
                  Step {item.step}
                </span>
                <h3 className="mt-0.5 font-display text-lg font-medium text-[#1E1A16]">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#7A6F62]">
                  {item.note}
                </p>
              </div>
            </StaggerItem>
          );
        })}
      </StaggerGroup>
    </section>
  );
}
