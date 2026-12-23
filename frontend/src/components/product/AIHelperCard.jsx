import { ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '../ui/Button';
import { TiltSurface } from '../ui/TiltSurface';
import { MEDIA } from '../../data/dummyData';
import { saveStudioSourceImage } from '../../utils/studioHandoff';

/**
 * Premium AI Image Studio helper card featuring a subtle floating 3D
 * product presentation card echoing KalaSangam's studio aesthetic.
 */
export function AIHelperCard({ coverImage }) {
  const previewSrc = coverImage?.url || MEDIA.productPottery;

  return (
    <section className="jaali-pattern relative overflow-hidden rounded-[24px] border border-[#E5D2B8] bg-gradient-to-br from-[#FFFDF9] via-[#FAF1E4] to-[#F4E3D6] p-6 shadow-[0_2px_12px_-2px_rgba(30,26,22,0.04),0_20px_46px_-24px_rgba(184,80,44,0.2)] sm:p-7">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-[#B8502C]/12 blur-3xl"
      />

      <div className="relative grid items-center gap-6 sm:grid-cols-12">
        <div className="sm:col-span-7">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EBCAB9] bg-white/85 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#963E1F]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            AI Image Studio
          </span>
          <h3 className="mt-3.5 font-display text-[22px] font-medium leading-snug tracking-[-0.02em] text-[#1E1A16] sm:text-2xl">
            Make your product photos marketplace-ready
          </h3>
          <p className="mt-2 text-[14px] leading-[1.68] text-[#52493F]">
            Remove distracting backgrounds, improve lighting and prepare your images
            for online marketplaces.
          </p>
          <div className="mt-5">
            <Button
              to="/ai-image-studio"
              variant="secondary"
              size="md"
              rightIcon={ArrowRight}
              onClick={() => {
                if (coverImage) saveStudioSourceImage(coverImage);
              }}
            >
              Open AI Image Studio
            </Button>
          </div>
        </div>

        {/* Subtle 3D floating studio object frame */}
        <div className="flex justify-center sm:col-span-5 sm:justify-end">
          <TiltSurface maxTilt={6} sheen={false} className="group/tilt w-full max-w-[190px]">
            <div className="relative p-2">
              <div
                aria-hidden="true"
                className="arch-frame absolute inset-0 translate-x-2 translate-y-2 border border-[#B88B4A]/35 bg-[#EFE4D3]/75"
                style={{ transform: 'translateZ(-14px)' }}
              />
              <div
                className="arch-frame relative aspect-[4/4.4] overflow-hidden border border-white bg-white p-1.5 shadow-[0_22px_44px_-18px_rgba(30,26,22,0.28)]"
                style={{ transform: 'translateZ(12px)' }}
              >
                <img
                  src={previewSrc}
                  alt="Preview of studio-enhanced craft photography"
                  className="arch-frame h-full w-full object-cover"
                />
              </div>
              <span
                className="absolute -bottom-1 -left-2 inline-flex items-center gap-1 rounded-full border border-[#E8E0D4] bg-white px-2.5 py-1 text-[10px] font-semibold text-[#1F3B34] shadow-md"
                style={{ transform: 'translateZ(26px)' }}
              >
                <Sparkles className="h-3 w-3 text-[#B8502C]" aria-hidden="true" />
                Studio Light
              </span>
            </div>
          </TiltSurface>
        </div>
      </div>
    </section>
  );
}
