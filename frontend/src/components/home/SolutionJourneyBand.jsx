import {
  Camera,
  ChevronRight,
  Compass,
  FileText,
  Hand,
  IndianRupee,
  ShoppingBag,
} from 'lucide-react';
import { FadeUp, StaggerGroup, StaggerItem } from '../common/MotionPrimitives';
import { useLanguage } from '../../hooks/useLanguage';

const FLOW_STAGES = [
  { key: 'craft', labelKey: 'landing.flowStages.craft', noteKey: 'landing.flowStages.craftNote', icon: Hand },
  { key: 'capture', labelKey: 'landing.flowStages.capture', noteKey: 'landing.flowStages.captureNote', icon: Camera },
  { key: 'catalog', labelKey: 'landing.flowStages.catalog', noteKey: 'landing.flowStages.catalogNote', icon: FileText },
  { key: 'price', labelKey: 'landing.flowStages.price', noteKey: 'landing.flowStages.priceNote', icon: IndianRupee },
  { key: 'connect', labelKey: 'landing.flowStages.connect', noteKey: 'landing.flowStages.connectNote', icon: Compass },
  { key: 'sell', labelKey: 'landing.flowStages.sell', noteKey: 'landing.flowStages.sellNote', icon: ShoppingBag },
];

/**
 * Calm transition introducing KalaSangam as the artisan's digital assistant
 * through the refined 6-stage flow: CRAFT → CAPTURE → CATALOG → PRICE → CONNECT → SELL.
 */
export function SolutionJourneyBand() {
  const { t } = useLanguage();
  return (
    <section
      aria-labelledby="solution-heading"
      className="relative bg-gradient-to-b from-[#FAF7F2] via-[#F2EBE0] to-[#FAF7F2] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <FadeUp className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#1F3B34]">
            <span className="h-px w-6 bg-[#1F3B34]/50" aria-hidden="true" />
            <span>{t('landing.solutionEyebrow')}</span>
            <span className="h-px w-6 bg-[#1F3B34]/50" aria-hidden="true" />
          </div>

          <h2
            id="solution-heading"
            className="mt-5 font-display text-3xl font-medium leading-[1.12] tracking-[-0.025em] text-[#1E1A16] sm:text-4xl lg:text-[50px]"
          >
            {t('landing.solutionTitle')}{' '}
            <span className="italic text-[#B8502C]">{t('landing.solutionTitleAccent')}</span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-[16.5px] leading-[1.75] text-[#52493F]">
            {t('landing.solutionSub')}
          </p>
        </FadeUp>

        {/* Refined Flow: CRAFT → CAPTURE → CATALOG → PRICE → CONNECT → SELL */}
        <StaggerGroup
          stagger={0.08}
          className="mt-14 grid grid-cols-2 gap-y-8 gap-x-4 sm:grid-cols-3 lg:mt-16 lg:flex lg:items-center lg:justify-between lg:gap-2"
        >
          {FLOW_STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            const isLast = idx === FLOW_STAGES.length - 1;

            return (
              <StaggerItem
                key={stage.key}
                y={16}
                className="flex items-center justify-center lg:flex-1"
              >
                <div className="flex flex-col items-center text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full border border-[#DFD4C2] bg-[#FAF7F2] text-[#1E1A16] shadow-[0_10px_24px_-14px_rgba(30,26,22,0.18)]">
                    <Icon className="h-5 w-5 text-[#B8502C]" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <span className="mt-3.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#1E1A16]">
                    {t(stage.labelKey)}
                  </span>
                  <span className="mt-1 text-xs text-[#7A6F62]">{t(stage.noteKey)}</span>
                </div>

                {!isLast && (
                  <ChevronRight
                    aria-hidden="true"
                    className="mx-1 hidden h-4 w-4 shrink-0 text-[#B88B4A]/70 lg:block"
                  />
                )}
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </div>
    </section>
  );
}
