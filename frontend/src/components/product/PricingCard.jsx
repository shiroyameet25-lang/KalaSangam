import { IndianRupee, Loader2, Sparkles, TrendingUp } from 'lucide-react';
import { FormSection } from './FormSection';
import { Skeleton } from '../ui/Skeleton';
import { formatINR } from '../../utils/formatters';
import { cn } from '../../utils/cn';

function CostInput({ id, label, value, onChange, placeholder }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-semibold text-[#1E1A16]">
        {label}
      </label>
      <div className="flex items-center rounded-2xl border border-[#E2D8C7] bg-[#FAF7F2]/60 px-3.5 transition focus-within:border-[#B8502C] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#B8502C]/15">
        <IndianRupee className="h-4 w-4 shrink-0 text-[#7A6F62]" aria-hidden="true" />
        <input
          id={id}
          type="number"
          min="0"
          step="10"
          inputMode="numeric"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="min-h-[46px] w-full bg-transparent pl-2 text-[15px] font-medium text-[#1E1A16] placeholder:font-normal placeholder:text-[#9C9182] focus:outline-none"
        />
      </div>
    </div>
  );
}

export function PricingCard({
  pricing,
  onChange,
  onRequestSuggestion,
  isSuggesting,
  suggestion,
}) {
  const material = Number(pricing.materialCost) || 0;
  const making = Number(pricing.makingCost) || 0;
  const other = Number(pricing.otherCost) || 0;
  const totalCost = material + making + other;

  return (
    <FormSection
      id="section-pricing"
      eyebrow="Step 3 · Fair Value"
      title="Pricing"
      description="Enter your making costs so KalaSangam can recommend a fair, sustainable selling price."
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <CostInput
          id="cost-material"
          label="Raw Material Cost"
          value={pricing.materialCost}
          onChange={(val) => onChange('materialCost', val)}
          placeholder="e.g. 450"
        />
        <CostInput
          id="cost-making"
          label="Making Cost"
          value={pricing.makingCost}
          onChange={(val) => onChange('makingCost', val)}
          placeholder="e.g. 600"
        />
        <CostInput
          id="cost-other"
          label="Other Costs"
          value={pricing.otherCost}
          onChange={(val) => onChange('otherCost', val)}
          placeholder="e.g. 120"
        />
      </div>

      {/* Total & AI Price Suggestion Box */}
      <div className="mt-6 rounded-[22px] border border-[#E7D6B6] bg-gradient-to-br from-[#FCF9F1] to-[#F5ECDB] p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D5B26]">
              Suggested Selling Price
            </p>

            {isSuggesting ? (
              <div className="mt-2.5 space-y-2">
                <Skeleton className="h-8 w-44" />
                <Skeleton className="h-3.5 w-56" />
              </div>
            ) : suggestion ? (
              <div className="mt-1.5">
                <p className="font-display text-3xl font-medium tracking-[-0.03em] text-[#1E1A16]">
                  {formatINR(suggestion.min)}{' '}
                  <span className="text-lg font-normal text-[#7A6F62]">–</span>{' '}
                  {formatINR(suggestion.max)}
                </p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#1F3B34]">
                  <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                  Placeholder estimate · Total base cost {formatINR(totalCost)}
                </p>
              </div>
            ) : (
              <div className="mt-1.5">
                <p className="font-display text-xl font-medium text-[#52493F]">
                  AI suggestion will appear here
                </p>
                <p className="mt-0.5 text-xs text-[#7A6F62]">
                  {totalCost > 0
                    ? `Current base cost: ${formatINR(totalCost)} · Click to preview a fair range`
                    : 'Add your material and making costs to preview a fair range.'}
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onRequestSuggestion}
            disabled={isSuggesting}
            className={cn(
              'inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full border border-[#D7CCB9] bg-white px-5 text-sm font-semibold text-[#1E1A16] shadow-sm transition hover:border-[#A67B3E] hover:bg-[#FFFDF8] disabled:opacity-65 cursor-pointer'
            )}
          >
            {isSuggesting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-[#A67B3E]" aria-hidden="true" />
                <span>Calculating…</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 text-[#A67B3E]" aria-hidden="true" />
                <span>Get AI Price Suggestion</span>
              </>
            )}
          </button>
        </div>
      </div>
    </FormSection>
  );
}
