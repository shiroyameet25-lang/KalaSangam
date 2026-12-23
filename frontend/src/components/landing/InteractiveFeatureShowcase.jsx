import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Globe,
  IndianRupee,
  Languages,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { CORE_FEATURES, MEDIA, MULTILINGUAL_SAMPLES } from '../../data/dummyData';
import { Button } from '../ui/Button';
import { TiltSurface } from '../ui/TiltSurface';
import { SectionHeading } from '../common/SectionHeading';
import { FadeUp, EDITORIAL_EASE } from '../common/MotionPrimitives';
import { formatINR } from '../../utils/formatters';

function ImageStudioVisual() {
  const [enhanced, setEnhanced] = useState(true);

  return (
    <div className="relative overflow-hidden rounded-[22px] border border-[#E8E0D4] bg-[#F2ECE1] p-3">
      <div className="relative aspect-[4/3.1] overflow-hidden rounded-[16px] bg-[#E5DDD0]">
        <img
          src={MEDIA.productPottery}
          alt="Jaipur Blue Pottery vase showing workshop photo versus AI studio lighting"
          className="h-full w-full object-cover transition-all duration-700 ease-out"
          style={
            enhanced
              ? { filter: 'brightness(1.03) contrast(1.04) saturate(1.08)' }
              : { filter: 'brightness(0.76) contrast(0.84) saturate(0.62) sepia(0.18)' }
          }
        />

        {/* Subtle workshop shadow wash when viewing "Before" */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
            enhanced
              ? 'opacity-0'
              : 'bg-[radial-gradient(circle_at_30%_30%,transparent_20%,rgba(30,26,22,0.42)_100%)] opacity-100'
          }`}
        />

        {/* Top status chip */}
        <div className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full bg-[#1E1A16]/75 px-3 py-1.5 text-[11px] font-medium text-[#FAF7F2] backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-[#DFB97E]" aria-hidden="true" />
          <span>{enhanced ? 'Studio Enhanced · AI Placeholder' : 'Original Workshop Light'}</span>
        </div>

        {/* Clean toggle control */}
        <div className="absolute bottom-3.5 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/40 bg-[#FAF7F2]/92 p-1 shadow-[0_8px_24px_-8px_rgba(30,26,22,0.3)] backdrop-blur-md">
          <button
            type="button"
            onClick={() => setEnhanced(false)}
            className={`min-h-[34px] rounded-full px-4 text-xs font-semibold transition cursor-pointer ${
              !enhanced
                ? 'bg-[#1E1A16] text-white shadow-sm'
                : 'text-[#52493F] hover:text-[#1E1A16]'
            }`}
          >
            Before
          </button>
          <button
            type="button"
            onClick={() => setEnhanced(true)}
            className={`min-h-[34px] rounded-full px-4 text-xs font-semibold transition cursor-pointer ${
              enhanced
                ? 'bg-[#B8502C] text-white shadow-sm'
                : 'text-[#52493F] hover:text-[#1E1A16]'
            }`}
          >
            Studio After
          </button>
        </div>
      </div>
    </div>
  );
}

function AutoCatalogerVisual() {
  const [activeLang, setActiveLang] = useState('en');
  const sample = MULTILINGUAL_SAMPLES[activeLang];

  return (
    <div className="rounded-[22px] border border-[#E8E0D4] bg-[#F2ECE1] p-3">
      <div className="flex flex-col justify-between rounded-[16px] border border-[#E8E0D4] bg-white p-5 sm:p-6 min-h-[270px]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F3B34]">
            <Languages className="h-4 w-4" aria-hidden="true" />
            Live Preview · Output
          </span>
          <div
            role="tablist"
            aria-label="Choose listing language"
            className="inline-flex items-center gap-1 rounded-full bg-[#F2ECE1] p-1"
          >
            {Object.entries(MULTILINGUAL_SAMPLES).map(([key, item]) => {
              const selected = activeLang === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveLang(key)}
                  className={`min-h-[30px] rounded-full px-3 text-[11px] font-semibold transition cursor-pointer ${
                    selected
                      ? 'bg-[#1F3B34] text-white shadow-sm'
                      : 'text-[#52493F] hover:text-[#1E1A16]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeLang}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
            className="my-5"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
              Generated Product Title
            </p>
            <h4 className="mt-1.5 font-display text-2xl font-medium leading-snug text-[#1E1A16]">
              {sample.title}
            </h4>
            <p className="mt-2 text-sm leading-relaxed text-[#52493F]">{sample.subtitle}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {sample.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center rounded-full border border-[#C5D8D0] bg-[#E2ECE8]/70 px-3 py-1 text-xs font-medium text-[#1F3B34]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center justify-between border-t border-[#F2ECE1] pt-3.5 text-xs text-[#7A6F62]">
          <span className="inline-flex items-center gap-1.5">
            <Globe className="h-3.5 w-3.5 text-[#1F3B34]" aria-hidden="true" />
            Synced across 12+ languages
          </span>
          <span className="font-medium text-[#1F3B34]">Ready to publish</span>
        </div>
      </div>
    </div>
  );
}

function PricingAssistantVisual() {
  const [hours, setHours] = useState(14);
  const materialCost = 620;
  const hourlyFairWage = 95;
  const laborCost = hours * hourlyFairWage;
  const recommendedMin = Math.round((materialCost + laborCost) * 1.18 / 50) * 50;
  const recommendedMax = Math.round((materialCost + laborCost) * 1.38 / 50) * 50;

  return (
    <div className="rounded-[22px] border border-[#E8E0D4] bg-[#F2ECE1] p-3">
      <div className="flex min-h-[270px] flex-col justify-between rounded-[16px] border border-[#E8E0D4] bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7D5B26]">
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            Fair Price Simulator
          </span>
          <span className="rounded-full bg-[#F4EBD9] px-2.5 py-1 text-[11px] font-semibold text-[#7D5B26]">
            Sample Model
          </span>
        </div>

        <div className="mt-5 rounded-2xl border border-[#EFE5D1] bg-[#FAF7F2] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
            Recommended Retail Band
          </p>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="font-display text-3xl font-medium tracking-[-0.03em] text-[#1E1A16]">
              {formatINR(recommendedMin)}
            </span>
            <span className="text-sm text-[#7A6F62]">–</span>
            <span className="font-display text-3xl font-medium tracking-[-0.03em] text-[#1E1A16]">
              {formatINR(recommendedMax)}
            </span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#E8E0D4] pt-3 text-xs">
            <div className="text-[#52493F]">
              Material: <span className="font-semibold text-[#1E1A16]">{formatINR(materialCost)}</span>
            </div>
            <div className="text-right text-[#52493F]">
              Artisan Time: <span className="font-semibold text-[#1E1A16]">{formatINR(laborCost)}</span>
            </div>
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between text-xs font-medium">
            <span className="text-[#52493F]">Handcraft effort</span>
            <span className="font-semibold text-[#B8502C]">{hours} hours</span>
          </div>
          <input
            type="range"
            min="4"
            max="36"
            step="1"
            value={hours}
            onChange={(event) => setHours(Number(event.target.value))}
            aria-label="Adjust handcraft hours"
            className="craft-slider w-full"
          />
          <div className="mt-2 flex items-center justify-between text-[11px] text-[#7A6F62]">
            <span className="inline-flex items-center gap-1">
              <IndianRupee className="h-3 w-3" aria-hidden="true" />
              Protects fair skill wage
            </span>
            <span>4h – 36h</span>
          </div>
        </div>
      </div>
    </div>
  );
}

const ACCENT_STYLES = {
  terracotta: {
    eyebrow: 'text-[#B8502C]',
    checkBg: 'bg-[#F7E6DE] text-[#B8502C]',
  },
  forest: {
    eyebrow: 'text-[#1F3B34]',
    checkBg: 'bg-[#E2ECE8] text-[#1F3B34]',
  },
  zari: {
    eyebrow: 'text-[#7D5B26]',
    checkBg: 'bg-[#F4EBD9] text-[#7D5B26]',
  },
};

export function InteractiveFeatureShowcase() {
  return (
    <section id="features" className="relative bg-[#FAF7F2] pb-20 pt-10 sm:pb-28 sm:pt-14">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Core AI Studio"
          title="Three quiet tools built around how artisans actually work"
          description="No complicated menus or design jargon. Just clear, guided assistance that elevates handmade photography, storytelling, and pricing."
        />

        <div className="mt-14 space-y-8 lg:mt-16 lg:space-y-10">
          {CORE_FEATURES.map((feature, index) => {
            const isReversed = index === 1;
            const style = ACCENT_STYLES[feature.accent];

            return (
              <FadeUp key={feature.id} delay={0.05}>
                <TiltSurface maxTilt={2.2} sheen={false} className="group/tilt">
                  <article className="grid items-center gap-8 rounded-[28px] border border-[#E8E0D4] bg-white p-6 shadow-[0_2px_12px_-2px_rgba(30,26,22,0.04),0_20px_50px_-24px_rgba(30,26,22,0.12)] transition-all duration-300 hover:border-[#D7CCB9] hover:shadow-[0_28px_60px_-24px_rgba(30,26,22,0.16)] sm:p-8 lg:grid-cols-12 lg:gap-12 lg:p-10">
                    {/* Interactive Visual */}
                    <div
                      className={`lg:col-span-6 ${isReversed ? 'lg:order-2' : 'lg:order-1'}`}
                    >
                      {feature.id === 'image-studio' && <ImageStudioVisual />}
                      {feature.id === 'auto-cataloger' && <AutoCatalogerVisual />}
                      {feature.id === 'pricing-assistant' && <PricingAssistantVisual />}
                    </div>

                    {/* Copy */}
                    <div
                      className={`lg:col-span-6 ${isReversed ? 'lg:order-1 lg:pr-4' : 'lg:order-2 lg:pl-4'}`}
                    >
                      <p
                        className={`text-xs font-semibold uppercase tracking-[0.18em] ${style.eyebrow}`}
                      >
                        {feature.eyebrow}
                      </p>
                      <h3 className="mt-3 font-display text-3xl font-medium leading-[1.15] tracking-[-0.025em] text-[#1E1A16] sm:text-[34px]">
                        {feature.title}
                      </h3>
                      <p className="mt-4 text-[16px] leading-[1.72] text-[#52493F]">
                        {feature.description}
                      </p>

                      <ul className="mt-6 space-y-3">
                        {feature.highlights.map((item) => (
                          <li key={item} className="flex items-start gap-3 text-[15px] text-[#1E1A16]">
                            <span
                              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${style.checkBg}`}
                            >
                              <Check className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-8">
                        <Button
                          to={feature.ctaTo}
                          variant="outline"
                          size="md"
                          rightIcon={ArrowRight}
                        >
                          {feature.ctaLabel}
                        </Button>
                      </div>
                    </div>
                  </article>
                </TiltSurface>
              </FadeUp>
            );
          })}
        </div>
      </div>
    </section>
  );
}
