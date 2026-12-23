import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { ArrowLeft, ChevronRight, Sparkles } from 'lucide-react';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { PricingInputCard } from '../components/pricing/PricingInputCard';
import { CostBreakdown } from '../components/pricing/CostBreakdown';
import { PriceRecommendation } from '../components/pricing/PriceRecommendation';
import { PricingFactors } from '../components/pricing/PricingFactors';
import { MarketAnalysis } from '../components/pricing/MarketAnalysis';
import { PricingHistory } from '../components/pricing/PricingHistory';
import { PricingSummary } from '../components/pricing/PricingSummary';
import { Button } from '../components/ui/Button';
import {
  COMPLEXITY_OPTIONS,
  PRICING_PRODUCTS,
  QUALITY_OPTIONS,
} from '../data/dummyData';
import { FadeUp } from '../components/common/MotionPrimitives';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLanguage } from '../hooks/useLanguage';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { saveAiPricingRecord } from '../services/supabaseData';
import { cn } from '../utils/cn';

const FLOW_STEP_KEYS = ['costs', 'analyze', 'range', 'adjust', 'save'];

function computeCatalogBenchmark(selectedProduct, allProducts) {
  if (!allProducts.length) return null;
  const targetCat = String(selectedProduct?.categoryId || selectedProduct?.category || '').toLowerCase();
  const targetRegion = String(selectedProduct?.region || '').toLowerCase();

  let pool = allProducts.filter(
    (p) =>
      p.price > 0 &&
      (String(p.categoryId || '').toLowerCase() === targetCat ||
        String(p.category || '').toLowerCase() === targetCat)
  );
  let basisLabel = `${pool.length} live listing${pool.length === 1 ? '' : 's'} in ${selectedProduct?.category || 'this category'}`;

  if (targetRegion) {
    const regional = pool.filter((p) => String(p.region || '').toLowerCase() === targetRegion);
    if (regional.length >= 3) {
      pool = regional;
      basisLabel = `${pool.length} live listings in ${selectedProduct?.category} (${selectedProduct?.region})`;
    }
  }

  if (pool.length === 0) {
    pool = allProducts.filter((p) => p.price > 0);
    basisLabel = `${pool.length} active marketplace listings`;
  }

  const prices = pool.map((p) => Number(p.price)).sort((a, b) => a - b);
  const low = prices[0];
  const high = prices[prices.length - 1];
  const avg = Math.round(prices.reduce((sum, v) => sum + v, 0) / prices.length);
  const mid = prices[Math.floor(prices.length / 2)];
  return { low, high, avg, median: mid, sampleCount: prices.length, basisLabel };
}

function computeTransparentRecommendation(totalCost, qualityId, complexityId, benchmark) {
  const safeCost = Math.max(totalCost, 100);
  const qualityMult = QUALITY_OPTIONS.find((q) => q.id === qualityId)?.multiplier || 1;
  const complexityMult = COMPLEXITY_OPTIONS.find((c) => c.id === complexityId)?.multiplier || 1;

  // Transparent cost-plus formula anchored to materials + labour + positioning
  const costPlusTarget = safeCost * 1.42 * qualityMult * complexityMult;
  const blended = benchmark?.avg
    ? costPlusTarget * 0.65 + benchmark.avg * 0.35
    : costPlusTarget;

  const recommended = Math.max(Math.ceil(safeCost * 1.1), Math.round(blended / 25) * 25);
  const step = Math.max(100, Math.round((recommended * 0.14) / 25) * 25);

  const belowMarket = Math.max(safeCost, recommended - step * 2);
  const competitive = Math.max(safeCost, recommended - step);
  const premium = recommended + step;
  const high = recommended + step * 2;

  return {
    recommended,
    rangeMin: competitive,
    rangeMax: premium,
    marketLow: benchmark?.low ?? competitive,
    marketHigh: benchmark?.high ?? premium,
    marketAvg: benchmark?.avg ?? recommended,
    sampleCount: benchmark?.sampleCount ?? 0,
    basisLabel: benchmark?.basisLabel || 'cost-plus calculation',
    bands: [
      { key: 'below', label: 'Below Cost-Plus', value: Math.round(belowMarket) },
      { key: 'competitive', label: 'Competitive', value: Math.round(competitive) },
      { key: 'recommended', label: 'Suggested', value: recommended },
      { key: 'premium', label: 'Premium', value: Math.round(premium) },
      { key: 'high', label: 'High', value: Math.round(high) },
    ],
  };
}

export function PricingAssistant() {
  useDocumentTitle('Smart Pricing Assistant');
  const { t } = useLanguage();
  const { user, isAuthenticated } = useAuth();
  const { products: catalogProducts, updateProduct } = useCatalog();

  // Prefer the artisan's own products first, followed by live marketplace items
  const selectableProducts = useMemo(() => {
    if (!catalogProducts.length) return [];
    const own = catalogProducts.filter(
      (p) =>
        (user?.id && p.sellerUserId === user.id) ||
        (user?.artisanSlug && p.artisanSlug === user.artisanSlug)
    );
    const others = catalogProducts.filter((p) => !own.includes(p)).slice(0, 24);
    return [...own, ...others];
  }, [catalogProducts, user?.id, user?.artisanSlug]);

  const [selectedOverride, setSelectedOverride] = useState(null);
  const product = selectedOverride || selectableProducts[0] || PRICING_PRODUCTS[0];

  const [costs, setCosts] = useState({
    material: '350',
    labour: '350',
    packaging: '80',
    other: '70',
  });
  const [quantity, setQuantity] = useState('1');
  const [hours, setHours] = useState('6');
  const [quality, setQuality] = useState('premium');
  const [complexity, setComplexity] = useState('detailed');
  const [costError, setCostError] = useState('');

  const [recommendation, setRecommendation] = useState(null);
  const [selectedPrice, setSelectedPrice] = useState(0);
  const [saveStatus, setSaveStatus] = useState(''); // '' | 'saved-analysis' | 'saved-price' | 'error'
  const [statusMessage, setStatusMessage] = useState('');
  const [historyRefresh, setHistoryRefresh] = useState(0);

  const totalCost = useMemo(
    () =>
      (Number(costs.material) || 0) +
      (Number(costs.labour) || 0) +
      (Number(costs.packaging) || 0) +
      (Number(costs.other) || 0),
    [costs]
  );

  const benchmark = useMemo(
    () => computeCatalogBenchmark(product, catalogProducts),
    [product, catalogProducts]
  );

  const handleSelectProduct = (nextProduct) => {
    setSelectedOverride(nextProduct);
    setRecommendation(null);
    setCostError('');
    setSaveStatus('');
    setStatusMessage('');
  };

  const handleCostChange = (field, value) => {
    setCosts((prev) => ({ ...prev, [field]: value }));
    setCostError('');
    setSaveStatus('');
  };

  const handleAnalyze = () => {
    if (totalCost <= 0) {
      setCostError('Enter your raw material or labour cost first.');
      return;
    }
    setCostError('');
    setSaveStatus('');
    const result = computeTransparentRecommendation(totalCost, quality, complexity, benchmark);
    setRecommendation(result);
    setSelectedPrice(result.recommended);
  };

  const persistPricing = async (status) => {
    if (!recommendation) return;
    setStatusMessage('');
    if (!isAuthenticated || !user?.id) {
      setSaveStatus('error');
      setStatusMessage('Sign in with an artisan account to save pricing records.');
      return;
    }
    try {
      await saveAiPricingRecord(user.id, {
        productId: product?.dbId || null,
        productName: product?.name || 'Custom Craft',
        materialCost: Number(costs.material) || 0,
        labourCost: Number(costs.labour) || 0,
        packagingCost: Number(costs.packaging) || 0,
        otherCost: Number(costs.other) || 0,
        totalCost,
        quantity: Number(quantity) || 1,
        hoursSpent: Number(hours) || 0,
        qualityTier: quality,
        complexityTier: complexity,
        recommendedPrice: recommendation.recommended,
        rangeMin: recommendation.rangeMin,
        rangeMax: recommendation.rangeMax,
        marketAvg: recommendation.marketAvg,
        selectedPrice,
        analysisPayload: recommendation,
        status: status === 'saved-price' ? 'applied' : 'saved',
      });

      if (status === 'saved-price' && product?.dbId && product?.sellerUserId === user.id) {
        await updateProduct(product.dbId, { price: Number(selectedPrice) });
      }
      setSaveStatus(status);
      setHistoryRefresh((n) => n + 1);
      setTimeout(() => setSaveStatus((prev) => (prev === status ? '' : prev)), 4500);
    } catch (err) {
      setSaveStatus('error');
      setStatusMessage(err?.message || 'Could not save pricing analysis.');
    }
  };

  const activeFlowIndex =
    saveStatus === 'saved-price'
      ? 4
      : recommendation && selectedPrice !== recommendation.recommended
        ? 3
        : recommendation
          ? 2
          : 0;

  return (
    <DashboardLayout title={t('pricing.title')} subtitle={t('pricing.subtitle')}>
      <div className="space-y-6">
        <FadeUp className="flex flex-wrap items-center justify-between gap-3">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs font-medium text-[#7A6F62] sm:text-[13px]"
          >
            <Link to="/dashboard" className="transition hover:text-[#1E1A16]">
              {t('nav.dashboard')}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-[#A79B8A]" aria-hidden="true" />
            <span className="font-semibold text-[#1E1A16]">{t('pricing.title')}</span>
          </nav>

          <Button to="/dashboard" variant="ghost" size="sm" leftIcon={ArrowLeft}>
            {t('common.backToDashboard')}
          </Button>
        </FadeUp>

        <FadeUp delay={0.04}>
          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7D5B26]">
                <Sparkles className="h-3.5 w-3.5 text-[#B8502C]" aria-hidden="true" />
                {t('pricing.eyebrow')}
              </p>
              <h2 className="mt-1 font-display text-3xl font-medium tracking-[-0.025em] text-[#1E1A16] sm:text-[36px]">
                {t('pricing.title')}
              </h2>
              <p className="mt-1.5 max-w-2xl text-[15px] text-[#52493F]">
                Transparent cost-plus calculation paired with live KalaSangam category benchmarks. Suggested prices are estimates — you always control the final price.
              </p>
            </div>

            <div
              aria-label="Pricing workflow steps"
              className="inline-flex flex-wrap items-center gap-1.5 rounded-full border border-[#E8E0D4] bg-white px-3 py-2 text-xs shadow-[0_2px_10px_-4px_rgba(30,26,22,0.08)]"
            >
              {FLOW_STEP_KEYS.map((key, idx) => (
                <span key={key} className="inline-flex items-center gap-1.5">
                  <span
                    className={cn(
                      'whitespace-nowrap rounded-full px-2.5 py-1 font-semibold transition-colors',
                      idx === activeFlowIndex
                        ? 'bg-[#B8502C] text-white'
                        : idx < activeFlowIndex
                          ? 'bg-[#E2ECE8] text-[#1F3B34]'
                          : 'text-[#7A6F62]'
                    )}
                  >
                    {t(`pricing.flowSteps.${key}`)}
                  </span>
                  {idx < FLOW_STEP_KEYS.length - 1 && (
                    <span aria-hidden="true" className="text-[#D7CCB9]">
                      →
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>
        </FadeUp>

        {statusMessage && (
          <p role="alert" className="rounded-2xl border border-[#F0C7BC] bg-[#FCF1EE] px-4 py-3 text-xs font-medium text-[#963E1F]">
            {statusMessage}
          </p>
        )}

        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-7">
          <div
            className={cn(
              'min-w-0 space-y-5 lg:col-span-5 lg:order-1',
              recommendation ? 'order-2' : 'order-1'
            )}
          >
            <FadeUp delay={0.06}>
              <PricingInputCard
                product={product}
                catalogProducts={selectableProducts}
                onSelectProduct={handleSelectProduct}
                quantity={quantity}
                onQuantityChange={setQuantity}
                hours={hours}
                onHoursChange={setHours}
                quality={quality}
                onQualityChange={setQuality}
                complexity={complexity}
                onComplexityChange={setComplexity}
              />
            </FadeUp>

            <FadeUp delay={0.09}>
              <CostBreakdown
                costs={costs}
                onChange={handleCostChange}
                totalCost={totalCost}
                error={costError}
              />
            </FadeUp>

            <FadeUp delay={0.12}>
              <Button
                type="button"
                variant="primary"
                size="lg"
                leftIcon={Sparkles}
                onClick={handleAnalyze}
                className="w-full shadow-[0_14px_30px_-10px_rgba(184,80,44,0.5)]"
              >
                {t('pricing.getRecommendation')}
              </Button>
            </FadeUp>
          </div>

          <div
            className={cn(
              'min-w-0 lg:col-span-7 lg:order-2',
              recommendation ? 'order-1' : 'order-2'
            )}
          >
            <FadeUp delay={0.08}>
              <AnimatePresence mode="wait">
                <PriceRecommendation
                  key="recommendation"
                  hasResult={Boolean(recommendation)}
                  product={product}
                  totalCost={totalCost}
                  recommendation={recommendation}
                  selectedPrice={selectedPrice}
                  onPriceChange={(val) => {
                    setSelectedPrice(val);
                    setSaveStatus('');
                  }}
                  onAnalyze={handleAnalyze}
                />
              </AnimatePresence>
            </FadeUp>
          </div>
        </div>

        <FadeUp delay={0.08}>
          <PricingFactors />
        </FadeUp>

        <FadeUp delay={0.08}>
          <MarketAnalysis recommendation={recommendation} benchmark={benchmark} />
        </FadeUp>

        <FadeUp delay={0.08}>
          <PricingHistory refreshKey={historyRefresh} />
        </FadeUp>

        <PricingSummary
          hasResult={Boolean(recommendation)}
          isProcessing={false}
          selectedPrice={selectedPrice}
          saveStatus={saveStatus === 'error' ? '' : saveStatus}
          onSaveAnalysis={() => persistPricing('saved-analysis')}
          onRecalculate={handleAnalyze}
          onUsePrice={() => persistPricing('saved-price')}
        />

        <p className="border-t border-[#E8E0D4] pt-5 text-center text-xs text-[#7A6F62]">
          Benchmarks computed from live KalaBackend listings. Suggested prices are transparent estimates, never guaranteed market prices.
        </p>
      </div>
    </DashboardLayout>
  );
}
