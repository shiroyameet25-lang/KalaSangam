import { Compass, Info, Lightbulb } from 'lucide-react';
import { formatINR } from '../../utils/formatters';

/**
 * Market Insights card computed from live KalaSangam catalog products + calm Pricing Tip card.
 */
export function MarketAnalysis({ recommendation, benchmark }) {
  const sampleCount = benchmark?.sampleCount || 0;
  const minVal = recommendation?.marketLow ?? benchmark?.low ?? null;
  const maxVal = recommendation?.marketHigh ?? benchmark?.high ?? null;
  const avgVal = recommendation?.marketAvg ?? benchmark?.avg ?? null;
  const suggestedVal = recommendation?.recommended ?? null;

  return (
    <div className="grid gap-5 md:grid-cols-12">
      <section className="rounded-[24px] border border-[#E8E0D4] bg-white p-5 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_14px_34px_-22px_rgba(30,26,22,0.12)] sm:p-6 md:col-span-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E2ECE8] text-[#1F3B34]">
              <Compass className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 className="font-display text-xl font-medium text-[#1E1A16]">
              Catalog Market Reference
            </h3>
          </div>
          <span className="rounded-full bg-[#E2ECE8] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#1F3B34]">
            {sampleCount > 0 ? `${sampleCount} live listings` : 'Waiting for data'}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-[#FAF7F2] p-3.5">
            <p className="text-[11px] text-[#7A6F62]">Similar listings</p>
            <p className="mt-1 text-base font-semibold text-[#1E1A16]">
              {minVal !== null && maxVal !== null
                ? `${formatINR(minVal)} – ${formatINR(maxVal)}`
                : '—'}
            </p>
          </div>

          <div className="rounded-2xl bg-[#FAF7F2] p-3.5">
            <p className="text-[11px] text-[#7A6F62]">Catalog average</p>
            <p className="mt-1 text-base font-semibold text-[#1E1A16]">
              {avgVal !== null ? formatINR(avgVal) : '—'}
            </p>
          </div>

          <div className="rounded-2xl border border-[#CADBD4] bg-[#F1F6F4] p-3.5">
            <p className="text-[11px] text-[#1F3B34]">Suggested price</p>
            <p className="mt-1 text-base font-semibold text-[#1F3B34]">
              {suggestedVal !== null ? formatINR(suggestedVal) : '—'}
            </p>
          </div>
        </div>

        <p className="mt-4 flex items-start gap-2 rounded-xl bg-[#FBF8F3] px-3.5 py-2.5 text-[11.5px] leading-relaxed text-[#7A6F62]">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B88B4A]" aria-hidden="true" />
          <span>
            {benchmark?.basisLabel
              ? `Based on ${benchmark.basisLabel}. This reference is an estimate from KalaSangam listings — not a guaranteed external market price.`
              : 'Catalog comparison is an estimate only — final pricing always stays under your control.'}
          </span>
        </p>
      </section>

      <aside className="flex flex-col justify-between rounded-[24px] border border-[#EFE5D1] bg-gradient-to-br from-[#FCF9F2] to-[#F5ECDB] p-5 sm:p-6 md:col-span-5">
        <div>
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-[#A67B3E] shadow-sm">
            <Lightbulb className="h-5 w-5" aria-hidden="true" />
          </span>
          <h3 className="mt-4 font-display text-xl font-medium text-[#1E1A16]">
            Pricing Tip
          </h3>
          <p className="mt-2 text-[14px] leading-[1.7] text-[#52493F]">
            Your price should cover your raw materials and labour, reflect your craft skill, and leave healthy room for direct or negotiated B2B orders.
          </p>
        </div>
        <p className="mt-4 text-[11px] font-medium text-[#7D5B26]">
          Fair pricing builds lasting craft businesses.
        </p>
      </aside>
    </div>
  );
}
