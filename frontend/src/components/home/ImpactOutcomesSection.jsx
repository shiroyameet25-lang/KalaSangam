import {
  Accessibility,
  Clock,
  Globe,
  Hand,
  IndianRupee,
  Languages,
  LayoutDashboard,
  Sparkles,
  Store,
} from 'lucide-react';
import { AnimatedCounter } from '../common/AnimatedCounter';
import { FadeUp, StaggerGroup, StaggerItem } from '../common/MotionPrimitives';
import { useLanguage } from '../../hooks/useLanguage';

const PILLAR_ICONS = [Languages, LayoutDashboard, Hand, Sparkles, IndianRupee, Accessibility];
const OUTCOME_ICONS = [Clock, Sparkles, Store, Globe, Languages, LayoutDashboard];

/**
 * Combined deep-espresso editorial band:
 * 1. "Technology should adapt to the artisan — not the other way around."
 * 2. "What changes when an artisan has KalaSangam?" (meaningful outcomes — NO fake user stats)
 */
export function ImpactOutcomesSection() {
  const { t } = useLanguage();
  const pillarsRaw = t('landing.outcomesPillars');
  const outcomesRaw = t('landing.outcomesList');
  const pillars = Array.isArray(pillarsRaw) ? pillarsRaw : [];
  const outcomes = Array.isArray(outcomesRaw) ? outcomesRaw : [];

  return (
    <section
      id="about"
      aria-labelledby="artisan-first-heading"
      className="relative overflow-hidden bg-[#1E1A16] py-20 text-[#FAF7F2] sm:py-28 lg:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-12 h-80 w-80 rounded-full bg-[#B8502C]/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-10 h-96 w-96 rounded-full bg-[#1F3B34]/28 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        {/* Part A: Artisan-First Statement */}
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
          <FadeUp className="lg:col-span-6">
            <div className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#DFB97E]">
              <span className="h-px w-6 bg-[#DFB97E]/70" aria-hidden="true" />
              <span>{t('landing.outcomesEyebrow')}</span>
            </div>

            <h2
              id="artisan-first-heading"
              className="mt-5 font-display text-3xl font-medium leading-[1.12] tracking-[-0.025em] text-[#FAF7F2] sm:text-4xl lg:text-[46px]"
            >
              {t('landing.outcomesTitle')}{' '}
              <span className="italic text-[#EED1A8]">{t('landing.outcomesTitleAccent')}</span>
            </h2>

            <p className="mt-5 max-w-lg text-[16px] leading-[1.78] text-[#FAF7F2]/75">
              {t('landing.outcomesSub')}
            </p>
          </FadeUp>

          <StaggerGroup
            stagger={0.06}
            className="grid gap-x-8 gap-y-0 divide-y divide-[#FAF7F2]/12 border-y border-[#FAF7F2]/12 sm:grid-cols-2 sm:divide-y-0 lg:col-span-6"
          >
            {pillars.map((label, idx) => {
              const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
              return (
                <StaggerItem
                  key={`${idx}-${label}`}
                  y={14}
                  className="flex items-center gap-3.5 py-4 sm:border-b sm:border-[#FAF7F2]/12"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FAF7F2]/[0.07] text-[#DFB97E]">
                    <Icon className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <span className="text-[14.5px] font-medium text-[#FAF7F2]/90">
                    {label}
                  </span>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </div>

        {/* Hairline Section Divider */}
        <div className="my-16 border-t border-[#FAF7F2]/12 sm:my-20" />

        {/* Part B: Meaningful Outcomes (Zero fabricated user counts) */}
        <FadeUp className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#DFB97E]">
            {t('landing.outcomesMeaningfulEyebrow')}
          </p>
          <h3 className="mt-3 font-display text-3xl font-medium leading-[1.15] tracking-[-0.025em] text-[#FAF7F2] sm:text-4xl">
            {t('landing.outcomesHeading')}
          </h3>
        </FadeUp>

        <StaggerGroup
          stagger={0.06}
          className="mt-10 grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-3"
        >
          {outcomes.map((label, idx) => {
            const Icon = OUTCOME_ICONS[idx % OUTCOME_ICONS.length];
            return (
              <StaggerItem
                key={`${idx}-${label}`}
                y={14}
                className="border-t border-[#FAF7F2]/15 pt-5"
              >
                <Icon className="h-5 w-5 text-[#DFB97E]" strokeWidth={1.7} aria-hidden="true" />
                <p className="mt-3 font-display text-[22px] font-medium leading-snug tracking-[-0.015em] text-[#FAF7F2]">
                  {label}
                </p>
              </StaggerItem>
            );
          })}
        </StaggerGroup>

        {/* Quiet Illustrative Workflow Comparison */}
        <FadeUp delay={0.08} className="mt-14 border-t border-[#FAF7F2]/12 pt-10">
          <div className="grid gap-8 sm:grid-cols-3">
            <div>
              <p className="font-display text-4xl font-medium tracking-[-0.03em] text-[#FAF7F2] sm:text-[46px]">
                <AnimatedCounter value={10} />+
              </p>
              <p className="mt-1.5 text-sm font-medium text-[#DFB97E]">
                {t('landing.metricLangsLabel')}
              </p>
              <p className="mt-1 text-xs text-[#FAF7F2]/55">
                {t('landing.metricLangsSub')}
              </p>
            </div>
            <div>
              <p className="font-display text-4xl font-medium tracking-[-0.03em] text-[#FAF7F2] sm:text-[46px]">
                ~<AnimatedCounter value={45} /> min → <AnimatedCounter value={2} /> min
              </p>
              <p className="mt-1.5 text-sm font-medium text-[#DFB97E]">
                {t('landing.metricTimeLabel')}
              </p>
              <p className="mt-1 text-xs text-[#FAF7F2]/55">
                {t('landing.metricTimeSub')}
              </p>
            </div>
            <div>
              <p className="font-display text-4xl font-medium tracking-[-0.03em] text-[#FAF7F2] sm:text-[46px]">
                <AnimatedCounter value={3} />
              </p>
              <p className="mt-1.5 text-sm font-medium text-[#DFB97E]">
                {t('landing.metricToolsLabel')}
              </p>
              <p className="mt-1 text-xs text-[#FAF7F2]/55">
                {t('landing.metricToolsSub')}
              </p>
            </div>
          </div>

          <p className="mt-6 text-[11px] text-[#FAF7F2]/45">
            {t('landing.metricDisclaimer')}
          </p>
        </FadeUp>
      </div>
    </section>
  );
}
