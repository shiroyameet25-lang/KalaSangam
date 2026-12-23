import { Camera, Compass, FileText, IndianRupee, Languages } from 'lucide-react';
import { MEDIA } from '../../data/dummyData';
import { FadeUp, StaggerGroup, StaggerItem } from '../common/MotionPrimitives';
import { useLanguage } from '../../hooks/useLanguage';

const PAIN_POINTS = [
  { id: 'photo', labelKey: 'landing.painPoints.photoLabel', detailKey: 'landing.painPoints.photoDetail', icon: Camera },
  { id: 'desc', labelKey: 'landing.painPoints.descLabel', detailKey: 'landing.painPoints.descDetail', icon: FileText },
  { id: 'pricing', labelKey: 'landing.painPoints.pricingLabel', detailKey: 'landing.painPoints.pricingDetail', icon: IndianRupee },
  { id: 'language', labelKey: 'landing.painPoints.languageLabel', detailKey: 'landing.painPoints.languageDetail', icon: Languages },
  { id: 'markets', labelKey: 'landing.painPoints.marketsLabel', detailKey: 'landing.painPoints.marketsDetail', icon: Compass },
];

/**
 * Editorial "Artisan Reality" section bridging the hero into the core problem.
 * Deliberately open typography + hairline rows — no boxed card grid.
 */
export function ArtisanRealitySection() {
  const { t } = useLanguage();
  return (
    <section
      id="artisan-reality"
      aria-labelledby="artisan-reality-heading"
      className="relative bg-[#FAF7F2] py-20 sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left: Asymmetric editorial statement + 5 pain-point indicators */}
          <div className="lg:col-span-7">
            <FadeUp>
              <div className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#B8502C]">
                <span className="h-px w-6 bg-[#B8502C]/65" aria-hidden="true" />
                <span>{t('landing.realityEyebrow')}</span>
              </div>

              <h2
                id="artisan-reality-heading"
                className="mt-5 font-display text-4xl font-medium leading-[1.09] tracking-[-0.025em] text-[#1E1A16] sm:text-5xl lg:text-[54px]"
              >
                {t('landing.realityTitle')}{' '}
                <span className="italic text-[#B8502C]">{t('landing.realityTitleAccent')}</span>
              </h2>

              <p className="mt-6 max-w-xl text-[16.5px] leading-[1.78] text-[#52493F] sm:text-[17.5px]">
                {t('landing.realitySub')}
              </p>
            </FadeUp>

            <StaggerGroup stagger={0.06} className="mt-10 divide-y divide-[#E8E0D4] border-y border-[#E8E0D4]">
              {PAIN_POINTS.map((item) => {
                const Icon = item.icon;
                return (
                  <StaggerItem key={item.id} y={14}>
                    <div className="flex items-start gap-4 py-4 sm:py-5">
                      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F2ECE1] text-[#B8502C]">
                        <Icon className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-display text-[19px] font-medium leading-snug text-[#1E1A16]">
                          {t(item.labelKey)}
                        </p>
                        <p className="mt-0.5 text-sm leading-relaxed text-[#7A6F62]">
                          {t(item.detailKey)}
                        </p>
                      </div>
                    </div>
                  </StaggerItem>
                );
              })}
            </StaggerGroup>
          </div>

          {/* Right: Calm editorial artisan photograph */}
          <FadeUp delay={0.12} className="lg:col-span-5 lg:sticky lg:top-28">
            <figure className="space-y-4">
              <div className="arch-frame overflow-hidden border border-[#E6DDD0] bg-[#EFE8DC] p-2 shadow-[0_24px_56px_-28px_rgba(30,26,22,0.2)]">
                <div className="arch-frame aspect-[4/4.6] overflow-hidden bg-[#E7DFD2]">
                  <img
                    src={MEDIA.artisanHands}
                    alt="Master artisan shaping wet terracotta clay carefully on a traditional spinning wheel"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <figcaption className="flex items-center justify-between gap-4 border-t border-[#E8E0D4] pt-3 text-xs text-[#7A6F62]">
                <span>{t('landing.realityCaption')}</span>
              </figcaption>
            </figure>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}
