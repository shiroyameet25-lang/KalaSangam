import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  Camera,
  FileText,
  IndianRupee,
  Sparkles,
  Store,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { FadeUp, StaggerGroup, StaggerItem } from '../common/MotionPrimitives';
import { useLanguage } from '../../hooks/useLanguage';

const JOURNEY_STEPS = [
  { number: '01', titleKey: 'landing.journeySteps.s1Title', detailKey: 'landing.journeySteps.s1Detail', icon: Camera },
  { number: '02', titleKey: 'landing.journeySteps.s2Title', detailKey: 'landing.journeySteps.s2Detail', icon: Sparkles },
  { number: '03', titleKey: 'landing.journeySteps.s3Title', detailKey: 'landing.journeySteps.s3Detail', icon: FileText },
  { number: '04', titleKey: 'landing.journeySteps.s4Title', detailKey: 'landing.journeySteps.s4Detail', icon: IndianRupee },
  { number: '05', titleKey: 'landing.journeySteps.s5Title', detailKey: 'landing.journeySteps.s5Detail', icon: Store },
];

/**
 * "From Craft to Market" storytelling timeline:
 * Horizontal progression with scroll-linked line on desktop; vertical timeline on mobile.
 */
export function CraftToMarketSection() {
  const { t } = useLanguage();
  const sectionRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 0.8', 'end 0.55'],
  });
  const lineScale = useTransform(scrollYProgress, [0, 1], [0.08, 1]);

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      aria-labelledby="craft-to-market-heading"
      className="relative bg-gradient-to-b from-[#FAF7F2] via-[#F3ECE0] to-[#FAF7F2] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <FadeUp className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#B8502C]">
            <span className="h-px w-6 bg-[#B8502C]/60" aria-hidden="true" />
            <span>{t('landing.journeyEyebrow')}</span>
            <span className="h-px w-6 bg-[#B8502C]/60" aria-hidden="true" />
          </div>
          <h2
            id="craft-to-market-heading"
            className="mt-4 font-display text-3xl font-medium leading-[1.12] tracking-[-0.025em] text-[#1E1A16] sm:text-4xl lg:text-[46px]"
          >
            {t('landing.journeyTitle')}
          </h2>
          <p className="mt-4 text-base leading-[1.7] text-[#52493F]">
            {t('landing.journeySub')}
          </p>
        </FadeUp>

        {/* Desktop horizontal timeline / Mobile vertical timeline */}
        <div className="relative mt-14 lg:mt-18">
          {/* Desktop scroll-linked rail */}
          <div
            aria-hidden="true"
            className="hidden h-[2px] bg-[#E2D8C7] lg:absolute lg:left-10 lg:right-10 lg:top-7 lg:block"
          >
            <motion.div
              style={prefersReducedMotion ? { scaleX: 1 } : { scaleX: lineScale }}
              className="h-full origin-left bg-gradient-to-r from-[#B8502C] via-[#B88B4A] to-[#1F3B34]"
            />
          </div>

          <StaggerGroup
            stagger={0.08}
            className="relative grid gap-8 lg:grid-cols-5 lg:gap-5"
          >
            {JOURNEY_STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isLast = idx === JOURNEY_STEPS.length - 1;

              return (
                <StaggerItem
                  key={step.number}
                  y={16}
                  className="relative flex gap-5 lg:flex-col lg:items-center lg:text-center"
                >
                  {/* Vertical mobile connecting line */}
                  {!isLast && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-8 left-7 top-14 w-[2px] bg-[#E2D8C7] lg:hidden"
                    />
                  )}

                  <span className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-[#FAF7F2] bg-white text-[#B8502C] shadow-[0_12px_28px_-14px_rgba(30,26,22,0.22)] ring-1 ring-[#E2D8C7]">
                    <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
                  </span>

                  <div className="pt-1 lg:pt-3">
                    <span className="font-display text-sm font-medium tracking-[0.06em] text-[#B88B4A]">
                      {step.number}
                    </span>
                    <h3 className="mt-1 font-display text-[21px] font-medium leading-snug text-[#1E1A16]">
                      {t(step.titleKey)}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#52493F]">
                      {t(step.detailKey)}
                    </p>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </div>

        <FadeUp delay={0.1} className="mt-14 text-center">
          <Button to="/add-product" variant="secondary" size="md" rightIcon={ArrowRight}>
            {t('landing.journeyCta')}
          </Button>
        </FadeUp>
      </div>
    </section>
  );
}
