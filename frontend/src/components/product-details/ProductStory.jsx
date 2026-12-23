import { Sparkles } from 'lucide-react';
import { TiltSurface } from '../ui/TiltSurface';
import { MEDIA } from '../../data/dummyData';

/**
 * Editorial "Story Behind the Craft" section with a restrained subtle 3D
 * floating decorative craft frame.
 */
export function ProductStory({ story, craftTechnique }) {
  return (
    <section
      aria-labelledby="story-heading"
      className="jaali-pattern overflow-hidden rounded-[26px] border border-[#E5D8C5] bg-gradient-to-br from-[#FFFFFF] via-[#FBF6EE] to-[#F3E9DA] p-6 shadow-[0_2px_12px_-2px_rgba(30,26,22,0.04),0_18px_42px_-24px_rgba(30,26,22,0.14)] sm:p-8"
    >
      <div className="grid items-center gap-8 md:grid-cols-12">
        <div className="md:col-span-7">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B8502C]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Craftsmanship
          </p>
          <h2
            id="story-heading"
            className="mt-2 font-display text-2xl font-medium leading-snug tracking-[-0.02em] text-[#1E1A16] sm:text-[30px]"
          >
            Story Behind the Craft
          </h2>
          <p className="mt-4 text-[15.5px] leading-[1.8] text-[#52493F]">{story}</p>
          <p className="mt-4 inline-flex items-center rounded-full border border-[#E2D8C7] bg-white/85 px-3.5 py-1.5 text-xs font-semibold text-[#1F3B34]">
            Technique: {craftTechnique}
          </p>
        </div>

        <div className="flex justify-center md:col-span-5 md:justify-end">
          <TiltSurface maxTilt={4.5} sheen={false} className="w-full max-w-[260px]">
            <div className="relative p-2">
              <div
                aria-hidden="true"
                className="arch-frame absolute inset-0 translate-x-2 translate-y-2 border border-[#B88B4A]/35 bg-[#EFE4D3]/70"
                style={{ transform: 'translateZ(-12px)' }}
              />
              <div
                className="arch-frame relative aspect-[4/3.6] overflow-hidden border-2 border-white bg-[#F2ECE1] shadow-[0_22px_44px_-18px_rgba(30,26,22,0.25)]"
                style={{ transform: 'translateZ(10px)' }}
              >
                <img
                  src={MEDIA.artisanHands}
                  alt="Artisan hands practicing traditional Indian craftsmanship"
                  loading="lazy"
                  className="arch-frame h-full w-full object-cover"
                />
              </div>
            </div>
          </TiltSurface>
        </div>
      </div>
    </section>
  );
}
