import { motion } from 'framer-motion';
import { Globe, Hand, Sparkles } from 'lucide-react';
import { TiltSurface } from '../ui/TiltSurface';

/**
 * Combined "About the Artisan" + "Story Behind the Craft" editorial band
 * featuring one subtle 3D decorative craft visual (Craft / Tradition / Digital Commerce).
 */
export function CraftStory({ artisan }) {
  return (
    <section
      aria-labelledby="craft-story-heading"
      className="grid gap-6 lg:grid-cols-12 lg:gap-7"
    >
      {/* Narrative Column */}
      <div className="space-y-5 lg:col-span-7">
        <div className="rounded-[24px] border border-[#E8E0D4] bg-white p-6 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04)] sm:p-7">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B8502C]">
            About the Artisan
          </p>
          <p className="mt-2.5 text-[15.5px] leading-[1.78] text-[#52493F]">
            {artisan.about}
          </p>
        </div>

        <div className="rounded-[24px] border border-[#E8E0D4] bg-white p-6 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04)] sm:p-7">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1F3B34]">
            Craftsmanship
          </p>
          <h2
            id="craft-story-heading"
            className="mt-1 font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16] sm:text-[28px]"
          >
            Story Behind the Craft
          </h2>
          <p className="mt-3 text-[15.5px] leading-[1.8] text-[#52493F]">
            {artisan.story}
          </p>
        </div>
      </div>

      {/* Subtle 3D Craft + Tradition + Digital Commerce Visual */}
      <div className="flex items-center justify-center rounded-[26px] border border-[#E5D8C5] bg-gradient-to-br from-[#FBF6EE] via-[#F4EBDC] to-[#EFE1CC] p-8 shadow-[0_2px_12px_-2px_rgba(30,26,22,0.04),0_18px_42px_-24px_rgba(30,26,22,0.12)] lg:col-span-5">
        <TiltSurface maxTilt={5} sheen={false} className="w-full max-w-[290px]">
          <div className="relative mx-auto flex h-[280px] items-center justify-center">
            {/* Soft back arch */}
            <div
              aria-hidden="true"
              className="arch-frame absolute h-[230px] w-[186px] translate-x-3 translate-y-3 border border-[#B88B4A]/35 bg-[#EAE0CE]/60"
              style={{ transform: 'translateZ(-16px)' }}
            />

            {/* Main arched craft image */}
            <div
              className="arch-frame relative h-[230px] w-[186px] overflow-hidden border-2 border-white bg-[#F2ECE1] p-1.5 shadow-[0_26px_54px_-18px_rgba(30,26,22,0.28)]"
              style={{ transform: 'translateZ(8px)' }}
            >
              <img
                src={artisan.heroImage}
                alt={`${artisan.craft} handmade piece`}
                className="arch-frame h-full w-full object-cover"
              />
            </div>

            {/* Subtle floating pills: Craft / Tradition / Digital Commerce */}
            <motion.span
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute left-0 top-6 inline-flex items-center gap-1.5 rounded-2xl border border-[#EBCAB9] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#963E1F] shadow-md"
              style={{ transform: 'translateZ(26px)' }}
            >
              <Hand className="h-3.5 w-3.5" aria-hidden="true" />
              Craft
            </motion.span>

            <motion.span
              animate={{ y: [0, 4, 0] }}
              transition={{ duration: 5.4, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
              className="absolute right-0 top-14 inline-flex items-center gap-1.5 rounded-2xl border border-[#E5D3B0] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#7D5B26] shadow-md"
              style={{ transform: 'translateZ(28px)' }}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Tradition
            </motion.span>

            <motion.span
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
              className="absolute bottom-4 right-2 inline-flex items-center gap-1.5 rounded-2xl border border-[#C5D8D0] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#1F3B34] shadow-md"
              style={{ transform: 'translateZ(32px)' }}
            >
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              Digital Commerce
            </motion.span>
          </div>
        </TiltSurface>
      </div>
    </section>
  );
}
