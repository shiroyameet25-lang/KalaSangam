import { Droplets, Grid2x2, Layers, Sparkles } from 'lucide-react';
import { CRAFT_SPECIALTIES } from '../../data/dummyData';
import { StaggerGroup, StaggerItem } from '../common/MotionPrimitives';
import { cn } from '../../utils/cn';

const ICONS = { Layers, Droplets, Grid2x2, Sparkles };

const TONES = {
  terracotta: 'bg-[#F7E6DE] text-[#B8502C]',
  zari: 'bg-[#F4EBD9] text-[#7D5B26]',
  forest: 'bg-[#E2ECE8] text-[#1F3B34]',
  neutral: 'bg-[#F2ECE1] text-[#52493F]',
};

export function CraftSpecialties() {
  return (
    <section aria-labelledby="specialties-heading" className="space-y-5">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B8502C]">
          Expertise
        </p>
        <h2
          id="specialties-heading"
          className="mt-1 font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16] sm:text-[28px]"
        >
          My Craft Specialties
        </h2>
      </div>

      <StaggerGroup stagger={0.07} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CRAFT_SPECIALTIES.map((item) => {
          const Icon = ICONS[item.icon] || Sparkles;
          return (
            <StaggerItem key={item.id} className="h-full">
              <article className="group flex h-full flex-col rounded-[22px] border border-[#E8E0D4] bg-white p-5 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-[#D7CCB9] hover:shadow-[0_20px_42px_-20px_rgba(30,26,22,0.16)]">
                <span
                  className={cn(
                    'flex h-11 w-11 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105',
                    TONES[item.tone] || TONES.neutral
                  )}
                >
                  <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-[20px] font-medium text-[#1E1A16]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#52493F]">
                  {item.description}
                </p>
              </article>
            </StaggerItem>
          );
        })}
      </StaggerGroup>
    </section>
  );
}
