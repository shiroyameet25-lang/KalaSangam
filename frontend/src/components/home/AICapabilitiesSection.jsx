import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  MoveHorizontal,
  Sparkles,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { MEDIA } from '../../data/dummyData';
import { EDITORIAL_EASE, FadeUp } from '../common/MotionPrimitives';
import { formatINR } from '../../utils/formatters';
import { useLanguage } from '../../hooks/useLanguage';

/* -------------------------------------------------------------------------- */
/* Feature 01 — Interactive Before / After Studio Visual                      */
/* -------------------------------------------------------------------------- */
function ImageStudioEditorialVisual() {
  const { t } = useLanguage();
  const containerRef = useRef(null);
  const [pos, setPos] = useState(50);
  const [dragging, setDragging] = useState(false);

  const updatePos = (clientX) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPos(Math.max(6, Math.min(94, ((clientX - rect.left) / rect.width) * 100)));
  };

  return (
    <div className="space-y-3">
      <div
        ref={containerRef}
        onPointerDown={(e) => {
          setDragging(true);
          updatePos(e.clientX);
          e.currentTarget.setPointerCapture?.(e.pointerId);
        }}
        onPointerMove={(e) => dragging && updatePos(e.clientX)}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        className="relative aspect-[4/3.3] w-full touch-none select-none overflow-hidden rounded-[24px] border border-[#E5DCCD] bg-[#EFE8DC] shadow-[0_24px_56px_-26px_rgba(30,26,22,0.2)] cursor-ew-resize"
      >
        {/* AFTER: Clean Studio Presentation */}
        <img
          src={MEDIA.productPottery}
          alt="Enhanced Jaipur blue pottery vase in clean daylight studio presentation"
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
          style={{ filter: 'brightness(1.04) contrast(1.05) saturate(1.08)' }}
          draggable={false}
        />

        {/* BEFORE: Dim workshop capture */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
        >
          <img
            src={MEDIA.productPottery}
            alt="Original dim workshop photograph before enhancement"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
            style={{ filter: 'brightness(0.72) contrast(0.84) saturate(0.55) sepia(0.22)' }}
            draggable={false}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_28%_28%,transparent_18%,rgba(28,22,17,0.44)_100%)]"
          />
        </div>

        {/* Labels */}
        <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-[#1E1A16]/75 px-3 py-1 text-[11px] font-medium text-[#FAF7F2] backdrop-blur-sm">
          {t('landing.workshopPhoto')}
        </span>
        <span className="pointer-events-none absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-[#1F3B34]/88 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
          <Sparkles className="h-3 w-3 text-[#DFB97E]" aria-hidden="true" />
          {t('landing.studioReady')}
        </span>

        {/* Handle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-[2px] -translate-x-1/2 bg-white/95 shadow-[0_0_12px_rgba(0,0,0,0.4)]"
          style={{ left: `${pos}%` }}
        >
          <span className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#B8502C] text-white shadow-lg">
            <MoveHorizontal className="h-4 w-4" />
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3 px-1">
        <span className="text-[11px] font-medium text-[#7A6F62]">{t('landing.before')}</span>
        <input
          type="range"
          min="6"
          max="94"
          value={Math.round(pos)}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label="Compare before and after craft photo enhancement"
          className="craft-slider flex-1"
        />
        <span className="text-[11px] font-semibold text-[#1F3B34]">{t('landing.afterDemo')}</span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Feature 02 — Grounded Multilingual Auto-Catalog Demo                       */
/* -------------------------------------------------------------------------- */
const LANG_DEMO_MAP = {
  gu: {
    label: 'Gujarati',
    native: 'ગુજરાતી',
    input: 'આ સાડી મેં હાથથી વણી છે, રેશમની છે અને બનાવવામાં ઘણો સમય લાગ્યો છે.',
    title: 'Handwoven Silk Saree',
    description:
      'Handwoven silk saree crafted with traditional weaving techniques. Each piece requires significant time and care, reflecting the artisan’s skill.',
    material: 'Silk',
    highlights: ['Handwoven silk', 'Traditional weaving', 'Careful finishing'],
    keywords: ['Handwoven Silk Saree', 'Traditional Textile', 'Handmade'],
  },
  hi: {
    label: 'Hindi',
    native: 'हिन्दी',
    input: 'यह मिट्टी का मटका मैंने चाक पर हाथ से बनाया है और ऊपर सफेद डिज़ाइन बनाई है।',
    title: 'Handcrafted Clay Pot with Painted Rim',
    description:
      'Clay pot shaped by hand on a wheel with simple white traditional detailing around the rim. Crafted for calm, everyday utility.',
    material: 'Clay',
    highlights: ['Wheel-thrown', 'Natural clay', 'Hand-painted rim'],
    keywords: ['Clay Pot', 'Handcrafted Matka', 'Pottery'],
  },
  mr: {
    label: 'Marathi',
    native: 'मराठी',
    input: 'हा सुती दुपट्टा मी हातमागावर तयार केला आहे, खूप हलका आणि आरामदायक आहे.',
    title: 'Handwoven Lightweight Cotton Dupatta',
    description:
      'Lightweight cotton dupatta woven by hand on a traditional handloom. Designed to feel soft, breathable, and comfortable daily.',
    material: 'Cotton',
    highlights: ['Handloom weave', 'Lightweight feel', 'Breathable cotton'],
    keywords: ['Cotton Dupatta', 'Handloom', 'Daily Wear'],
  },
  bn: {
    label: 'Bengali',
    native: 'বাংলা',
    input: 'এই সুতির দোপাট্টাটি আমি হাতে তাঁতে বুনেছি। এটি খুব হালকা ও আরামদায়ক।',
    title: 'Handloom Cotton Dupatta',
    description:
      'Cotton dupatta woven patiently by hand on a loom. Soft drape suited for comfortable everyday wear.',
    material: 'Cotton',
    highlights: ['Hand-woven on loom', 'Natural cotton', 'Soft everyday drape'],
    keywords: ['Handloom Dupatta', 'Cotton Wrap', 'Artisan'],
  },
  ta: {
    label: 'Tamil',
    native: 'தமிழ்',
    input: 'இந்த பருத்தி துப்பட்டாவை நான் கைத்தறியில் நெய்தேன். இது மிகவும் லேசானது.',
    title: 'Handloom Cotton Dupatta',
    description:
      'Cotton dupatta carefully woven on a handloom, offering a lightweight feel and relaxed drape for daily use.',
    material: 'Cotton',
    highlights: ['Handloom woven', 'Cotton yarn', 'Easy lightweight drape'],
    keywords: ['Cotton Dupatta', 'Handloom', 'Lightweight'],
  },
  te: {
    label: 'Telugu',
    native: 'తెలుగు',
    input: 'ఈ కాటన్ దుపట్టాను నేను చేతితో మగ్గంపై నేసాను. చాలా సౌకర్యవంతంగా ఉంటుంది.',
    title: 'Handwoven Cotton Dupatta',
    description:
      'Cotton dupatta woven by hand on a traditional loom, crafted to be airy and comfortable throughout the day.',
    material: 'Cotton',
    highlights: ['Woven by hand', 'Breathable cotton', 'Comfortable fit'],
    keywords: ['Cotton Dupatta', 'Handwoven', 'Textile'],
  },
};

const LANG_ORDER = ['gu', 'hi', 'mr', 'bn', 'ta', 'te'];

function MultilingualCatalogVisual() {
  const { t } = useLanguage();
  const [active, setActive] = useState('gu');
  const sample = LANG_DEMO_MAP[active];

  return (
    <div className="space-y-5 rounded-[26px] border border-[#E5DCCD] bg-[#FFFFFF] p-5 shadow-[0_22px_50px_-28px_rgba(30,26,22,0.16)] sm:p-7">
      {/* Language Pills */}
      <div
        role="tablist"
        aria-label="Choose artisan language example"
        className="flex flex-wrap gap-1.5"
      >
        {LANG_ORDER.map((key) => {
          const isSelected = key === active;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActive(key)}
              className={`min-h-[34px] rounded-full px-3 text-xs font-semibold transition cursor-pointer ${
                isSelected
                  ? 'bg-[#1F3B34] text-white shadow-sm'
                  : 'border border-[#E5DCCD] bg-[#FAF7F2] text-[#52493F] hover:text-[#1E1A16]'
              }`}
            >
              {LANG_DEMO_MAP[key].native}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
          className="space-y-4"
        >
          {/* Artisan Regional Input */}
          <div className="rounded-2xl bg-[#F6EFE4] p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8E3F22]">
              {t('landing.artisanSpeaks')} · {sample.label}
            </p>
            <p className="mt-1.5 text-[14.5px] leading-relaxed text-[#1E1A16]">
              “{sample.input}”
            </p>
          </div>

          {/* Quiet AI Bridge */}
          <div className="flex items-center gap-3 px-2">
            <span className="h-px flex-1 bg-[#E5DCCD]" aria-hidden="true" />
            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1F3B34]">
              <Sparkles className="h-3 w-3 text-[#B8502C]" aria-hidden="true" />
              {t('landing.aiPreviewBridge')}
            </span>
            <span className="h-px flex-1 bg-[#E5DCCD]" aria-hidden="true" />
          </div>

          {/* Structured Output */}
          <div className="space-y-3 rounded-2xl border border-[#DCE6E1] bg-[#F7FAF8] p-4 sm:p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-display text-xl font-medium text-[#1E1A16]">
                {sample.title}
              </p>
              <span className="text-[11px] font-semibold text-[#1F3B34]">
                {t('landing.materialPrefix')}: {sample.material}
              </span>
            </div>
            <p className="text-[13.5px] leading-relaxed text-[#52493F]">
              {sample.description}
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {sample.highlights.map((h) => (
                <span
                  key={h}
                  className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-[#1E1A16] border border-[#DCE6E1]"
                >
                  <Check className="h-3 w-3 text-[#1F3B34]" strokeWidth={2.5} aria-hidden="true" />
                  {h}
                </span>
              ))}
            </div>
            <p className="border-t border-[#DCE6E1] pt-2.5 text-[11px] text-[#52493F]">
              <span className="font-semibold text-[#1E1A16]">{t('landing.keywordsPrefix')}:</span>{' '}
              {sample.keywords.join(' · ')}
            </p>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Feature 03 — Transparent Smart Pricing Breakdown (Simulated Demo)          */
/* -------------------------------------------------------------------------- */
function SmartPricingVisual() {
  const { t } = useLanguage();
  const [hours, setHours] = useState(12);
  const materialCost = 420;
  const productionCost = 140;
  const labourCost = hours * 70;
  const totalCost = materialCost + productionCost + labourCost;
  const suggestedMin = Math.round((totalCost * 1.2) / 50) * 50;
  const suggestedMax = Math.round((totalCost * 1.42) / 50) * 50;

  return (
    <div className="rounded-[26px] border border-[#E6DAC6] bg-white p-6 shadow-[0_22px_50px_-28px_rgba(30,26,22,0.16)] sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F2ECE1] pb-4">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7D5B26]">
          {t('landing.fairPriceFormula')}
        </p>
        <span className="rounded-full bg-[#F4EBD9] px-2.5 py-0.5 text-[10px] font-semibold text-[#7D5B26]">
          {t('landing.simulatedDemoData')}
        </span>
      </div>

      {/* Cost Equation Rows */}
      <dl className="mt-4 divide-y divide-[#F2ECE1] text-sm">
        <div className="flex items-center justify-between py-2.5">
          <dt className="text-[#52493F]">{t('landing.productionCostLabel')}</dt>
          <dd className="font-semibold text-[#1E1A16]">{formatINR(productionCost)}</dd>
        </div>
        <div className="flex items-center justify-between py-2.5">
          <dt className="text-[#52493F]">{t('landing.materialCostLabel')}</dt>
          <dd className="font-semibold text-[#1E1A16]">+ {formatINR(materialCost)}</dd>
        </div>
        <div className="flex items-center justify-between py-2.5">
          <dt className="text-[#52493F]">{t('landing.labourLabel', { hours })}</dt>
          <dd className="font-semibold text-[#1E1A16]">+ {formatINR(labourCost)}</dd>
        </div>
        <div className="flex items-center justify-between py-2.5">
          <dt className="text-[#52493F]">{t('landing.marketContextLabel')}</dt>
          <dd className="text-xs font-medium text-[#7D5B26]">{t('landing.simulatedRange')}</dd>
        </div>
      </dl>

      {/* Suggested Range Output */}
      <div className="mt-5 rounded-2xl border border-[#E7D6B6] bg-gradient-to-br from-[#FCF9F1] to-[#F4EBD9] p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D5B26]">
          {t('landing.suggestedSellingRange')}
        </p>
        <p className="mt-1.5 font-display text-3xl font-medium tracking-[-0.03em] text-[#1E1A16] sm:text-[36px]">
          {formatINR(suggestedMin)}{' '}
          <span className="text-xl font-normal text-[#7A6F62]">–</span>{' '}
          {formatINR(suggestedMax)}
        </p>
        <p className="mt-1 text-xs text-[#52493F]">
          {t('landing.baseCostLabel')}: <span className="font-semibold text-[#1E1A16]">{formatINR(totalCost)}</span>
        </p>
      </div>

      {/* Interactive Handcraft Effort Slider */}
      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between text-xs font-medium">
          <span className="text-[#52493F]">{t('landing.adjustMakingTime')}</span>
          <span className="font-semibold text-[#B8502C]">{hours} {t('common.hours')}</span>
        </div>
        <input
          type="range"
          min="4"
          max="30"
          step="1"
          value={hours}
          onChange={(e) => setHours(Number(e.target.value))}
          aria-label="Adjust craft making hours for sample price estimate"
          className="craft-slider w-full"
        />
      </div>

      <p className="mt-4 text-[11px] leading-relaxed text-[#7A6F62]">
        {t('landing.pricingDisclaimer')}
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Concise inline workflow strip shown beside each feature CTA                */
/* -------------------------------------------------------------------------- */
function WorkflowStrip({ steps, accent = 'text-[#B8502C]' }) {
  return (
    <div className="mt-6 rounded-2xl border border-[#E8E0D4] bg-white/80 px-4 py-3">
      <p className={`text-[10.5px] font-semibold uppercase tracking-[0.14em] ${accent}`}>
        How it works
      </p>
      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#1E1A16]">
        {steps.map((step, idx) => (
          <span key={step} className="inline-flex items-center gap-2">
            <span>{step}</span>
            {idx < steps.length - 1 && (
              <span className="text-[#B8A992]" aria-hidden="true">→</span>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Combined Editorial AI Capabilities Section (NOT a card grid)               */
/* -------------------------------------------------------------------------- */
export function AICapabilitiesSection() {
  const { t } = useLanguage();
  const imagePoints = t('landing.featuresImagePoints');
  const pointsList = Array.isArray(imagePoints) ? imagePoints : [];

  return (
    <section
      id="features"
      aria-label="Core AI capabilities"
      className="relative bg-[#FAF7F2] py-10 sm:py-16"
    >
      <div className="mx-auto max-w-7xl divide-y divide-[#E6DDD0] px-5 sm:px-8">
        {/* Feature 01 — AI Image Studio */}
        <div className="grid items-center gap-10 py-16 lg:grid-cols-12 lg:gap-16 lg:py-24">
          <FadeUp className="lg:col-span-6">
            <ImageStudioEditorialVisual />
          </FadeUp>

          <FadeUp delay={0.08} className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B8502C]">
              {t('landing.featuresImageEyebrow')}
            </p>
            <h2 className="mt-3 font-display text-3xl font-medium leading-[1.12] tracking-[-0.025em] text-[#1E1A16] sm:text-4xl lg:text-[42px]">
              {t('landing.featuresImageTitle')}
            </h2>
            <p className="mt-4 text-[16px] leading-[1.75] text-[#52493F]">
              {t('landing.featuresImageSub')}
            </p>
            <ul className="mt-6 space-y-2.5 text-[15px] text-[#1E1A16]">
              {pointsList.map((point) => (
                <li key={point} className="flex items-start gap-3">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-[#B8502C]" strokeWidth={2.5} aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <WorkflowStrip
              accent="text-[#B8502C]"
              steps={[
                'Upload your product image',
                'Improve presentation',
                'Preview',
                'Use in your listing',
              ]}
            />
            <div className="mt-6">
              <Button to="/ai-image-studio" variant="outline" size="md" rightIcon={ArrowRight}>
                {t('landing.featuresImageCta')}
              </Button>
            </div>
          </FadeUp>
        </div>

        {/* Feature 02 — Multilingual Auto-Catalog */}
        <div className="grid items-center gap-10 py-16 lg:grid-cols-12 lg:gap-16 lg:py-24">
          <FadeUp className="lg:order-2 lg:col-span-6">
            <MultilingualCatalogVisual />
          </FadeUp>

          <FadeUp delay={0.08} className="lg:order-1 lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1F3B34]">
              {t('landing.featuresCatalogEyebrow')}
            </p>
            <h2 className="mt-3 font-display text-3xl font-medium leading-[1.12] tracking-[-0.025em] text-[#1E1A16] sm:text-4xl lg:text-[42px]">
              {t('landing.featuresCatalogTitle')}
            </h2>
            <p className="mt-4 text-[16px] leading-[1.75] text-[#52493F]">
              {t('landing.featuresCatalogSub')}
            </p>
            <p className="mt-4 text-sm text-[#7A6F62]">
              {t('landing.featuresCatalogNote')}
            </p>
            <WorkflowStrip
              accent="text-[#1F3B34]"
              steps={[
                'Speak in your language',
                'Generate structured product info',
                'Review',
                'Publish',
              ]}
            />
            <div className="mt-6">
              <Button to="/auto-cataloger" variant="outline" size="md" rightIcon={ArrowRight}>
                {t('landing.featuresCatalogCta')}
              </Button>
            </div>
          </FadeUp>
        </div>

        {/* Feature 03 — Smart Pricing */}
        <div className="grid items-center gap-10 py-16 lg:grid-cols-12 lg:gap-16 lg:py-24">
          <FadeUp className="lg:col-span-6">
            <SmartPricingVisual />
          </FadeUp>

          <FadeUp delay={0.08} className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7D5B26]">
              {t('landing.featuresPricingEyebrow')}
            </p>
            <h2 className="mt-3 font-display text-3xl font-medium leading-[1.12] tracking-[-0.025em] text-[#1E1A16] sm:text-4xl lg:text-[42px]">
              {t('landing.featuresPricingTitle')}
            </h2>
            <p className="mt-4 text-[16px] leading-[1.75] text-[#52493F]">
              {t('landing.featuresPricingSub')}
            </p>
            <p className="mt-4 text-sm text-[#7A6F62]">
              {t('landing.featuresPricingNote')}
            </p>
            <WorkflowStrip
              accent="text-[#7D5B26]"
              steps={[
                'Enter product details',
                'Review suggested price',
                'Adjust',
                'Publish',
              ]}
            />
            <div className="mt-6">
              <Button to="/pricing-assistant" variant="outline" size="md" rightIcon={ArrowRight}>
                {t('landing.featuresPricingCta')}
              </Button>
            </div>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}
