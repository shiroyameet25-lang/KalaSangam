import { Link } from 'react-router-dom';
import { ArrowRight, Hand, ShoppingBag } from 'lucide-react';
import { FadeUp } from '../common/MotionPrimitives';
import { useLanguage } from '../../hooks/useLanguage';

/**
 * Final emotional CTA paired with two unmistakably separate Get Started entry
 * paths — Artisan vs Buyer — dissolving gracefully into the footer.
 */
export function FinalCTASection() {
  const { t } = useLanguage();
  return (
    <section
      aria-labelledby="final-cta-heading"
      className="relative bg-gradient-to-b from-[#FAF7F2] via-[#F2E9DB] to-[#E9DBC6] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <FadeUp className="mx-auto max-w-3xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8E3F22]">
            {t('landing.finalEyebrow')}
          </p>

          <h2
            id="final-cta-heading"
            className="mt-5 font-display text-4xl font-medium leading-[1.1] tracking-[-0.025em] text-[#1E1A16] sm:text-5xl lg:text-[52px]"
          >
            {t('landing.finalTitle')}{' '}
            <span className="block italic text-[#B8502C]">
              {t('landing.finalTitleAccent')}
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-[16px] leading-[1.75] text-[#52493F]">
            {t('landing.finalSub')}
          </p>
        </FadeUp>

        {/* Two Distinct Login / Get Started Paths */}
        <FadeUp delay={0.08} className="mt-12 grid gap-5 md:grid-cols-2">
          <Link
            to="/login/artisan"
            className="group flex flex-col rounded-[26px] border border-[#E5C9BA] bg-[#FCF4F0]/95 p-7 text-left shadow-[0_18px_40px_-26px_rgba(184,80,44,0.22)] transition hover:-translate-y-1 hover:border-[#B8502C]"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#B8502C] text-white">
                <Hand className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
              </span>
              <span className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#963E1F]">
                {t('landing.finalArtisanBadge')}
              </span>
            </div>
            <h3 className="mt-5 font-display text-2xl font-medium text-[#1E1A16]">
              {t('landing.finalArtisanTitle')}
            </h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-[#52493F]">
              {t('landing.finalArtisanDesc')}
            </p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#963E1F]">
              <span>{t('landing.finalArtisanCta')}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </span>
          </Link>

          <Link
            to="/login/buyer"
            className="group flex flex-col rounded-[26px] border border-[#C3D8CE] bg-[#F2F7F4]/95 p-7 text-left shadow-[0_18px_40px_-26px_rgba(31,59,52,0.2)] transition hover:-translate-y-1 hover:border-[#1F3B34]"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1F3B34] text-white">
                <ShoppingBag className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
              </span>
              <span className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#1F3B34]">
                {t('landing.finalBuyerBadge')}
              </span>
            </div>
            <h3 className="mt-5 font-display text-2xl font-medium text-[#1E1A16]">
              {t('landing.finalBuyerTitle')}
            </h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-[#52493F]">
              {t('landing.finalBuyerDesc')}
            </p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1F3B34]">
              <span>{t('landing.finalBuyerCta')}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </span>
          </Link>
        </FadeUp>
      </div>
    </section>
  );
}
