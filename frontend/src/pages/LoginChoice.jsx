import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Hand,
  Package,
  Search,
  ShoppingBag,
  Sparkles,
  Store,
} from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { FadeUp } from '../components/common/MotionPrimitives';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLanguage } from '../hooks/useLanguage';

export function LoginChoice() {
  useDocumentTitle('Welcome to KalaSangam — Choose Account');
  const { t } = useLanguage();

  return (
    <Layout>
      <section className="mx-auto flex min-h-[76vh] max-w-5xl flex-col justify-center px-5 py-16 sm:px-8 sm:py-24">
        <FadeUp className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B8502C]">
            {t('roleModal.accountsEyebrow')}
          </p>
          <h1 className="mt-3 font-display text-4xl font-medium leading-[1.1] tracking-[-0.025em] text-[#1E1A16] sm:text-5xl">
            {t('roleModal.title')}
          </h1>
          <p className="mt-4 text-base leading-[1.7] text-[#52493F]">
            {t('roleModal.subtitle')}
          </p>
        </FadeUp>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <FadeUp delay={0.05}>
            <div className="flex h-full flex-col rounded-[28px] border border-[#E7D0C2] bg-[#FCF6F2] p-8 shadow-[0_20px_50px_-28px_rgba(184,80,44,0.2)]">
              <div className="flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#B8502C] text-white">
                  <Hand className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div className="flex items-center gap-2 text-[#963E1F]/70">
                  <Store className="h-4 w-4" aria-hidden="true" />
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>
              <h2 className="mt-6 font-display text-3xl font-medium text-[#1E1A16]">
                {t('roleModal.artisanTitle')}
              </h2>
              <p className="mt-3 flex-1 text-[15px] leading-relaxed text-[#52493F]">
                {t('roleModal.artisanDesc')}
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <Link
                  to="/login/artisan"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#B8502C] px-6 text-sm font-semibold text-white transition hover:bg-[#963E1F]"
                >
                  <span>{t('roleModal.artisanCta')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/signup/artisan"
                  className="text-center text-xs font-semibold text-[#963E1F] underline-offset-4 hover:underline"
                >
                  {t('roleModal.createArtisan')}
                </Link>
              </div>
            </div>
          </FadeUp>

          <FadeUp delay={0.1}>
            <div className="flex h-full flex-col rounded-[28px] border border-[#C9DBD3] bg-[#F4F8F6] p-8 shadow-[0_20px_50px_-28px_rgba(31,59,52,0.18)]">
              <div className="flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1F3B34] text-white">
                  <ShoppingBag className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div className="flex items-center gap-2 text-[#1F3B34]/70">
                  <Search className="h-4 w-4" aria-hidden="true" />
                  <Package className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>
              <h2 className="mt-6 font-display text-3xl font-medium text-[#1E1A16]">
                {t('roleModal.buyerTitle')}
              </h2>
              <p className="mt-3 flex-1 text-[15px] leading-relaxed text-[#52493F]">
                {t('roleModal.buyerDesc')}
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <Link
                  to="/login/buyer"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#1F3B34] px-6 text-sm font-semibold text-white transition hover:bg-[#172C26]"
                >
                  <span>{t('roleModal.buyerCta')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/signup/buyer"
                  className="text-center text-xs font-semibold text-[#1F3B34] underline-offset-4 hover:underline"
                >
                  {t('roleModal.createBuyer')}
                </Link>
              </div>
            </div>
          </FadeUp>
        </div>

        <p className="mt-8 text-center text-xs text-[#7A6F62]">
          {t('roleModal.demoAuthNote')}
        </p>
      </section>
    </Layout>
  );
}
