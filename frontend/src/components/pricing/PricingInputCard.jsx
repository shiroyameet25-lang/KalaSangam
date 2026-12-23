import { useState } from 'react';
import { ArrowLeftRight, Check, Clock, Package } from 'lucide-react';
import { Modal } from '../ui/Modal';
import {
  COMPLEXITY_OPTIONS,
  PRICING_PRODUCTS,
  QUALITY_OPTIONS,
} from '../../data/dummyData';
import { ProductImage } from '../product/ProductImage';
import { cn } from '../../utils/cn';

/**
 * Product selection + craftsmanship positioning card (quantity, hours, quality, complexity).
 */
export function PricingInputCard({
  product,
  catalogProducts = [],
  onSelectProduct,
  quantity,
  onQuantityChange,
  hours,
  onHoursChange,
  quality,
  onQualityChange,
  complexity,
  onComplexityChange,
}) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const pickerItems = catalogProducts.length > 0 ? catalogProducts : PRICING_PRODUCTS;

  return (
    <div className="space-y-5">
      {/* 1. Choose a Product Card */}
      <section className="rounded-[24px] border border-[#E8E0D4] bg-white p-5 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_14px_34px_-22px_rgba(30,26,22,0.12)] sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B8502C]">
              Step 1 · Product
            </p>
            <h2 className="mt-0.5 font-display text-xl font-medium text-[#1E1A16]">
              Choose a Product
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full border border-[#E2D8C7] bg-[#FAF7F2] px-3.5 text-xs font-semibold text-[#1E1A16] transition hover:border-[#B8502C] hover:text-[#B8502C] cursor-pointer"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Change Product</span>
          </button>
        </div>

        <div className="flex flex-col gap-4 rounded-2xl border border-[#EFE7DB] bg-[#FAF7F2]/70 p-3.5 sm:flex-row sm:items-center">
          <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-[#E8E0D4] bg-[#F2ECE1]">
            {product.image ? (
              <ProductImage
                image={product.images?.length ? product.images : product.image}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[10px] font-semibold text-[#7A6F62]">
                No Photo
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#B8502C]">
              {product.category}
            </p>
            <h3 className="mt-0.5 truncate font-display text-xl font-medium text-[#1E1A16]">
              {product.name}
            </h3>
            <p className="mt-1 text-xs text-[#52493F]">
              {product.material} <span aria-hidden="true">·</span> {product.craftType}
            </p>
          </div>
        </div>
      </section>

      {/* 2. Product Details: Quantity, Time, Quality, Complexity */}
      <section className="rounded-[24px] border border-[#E8E0D4] bg-white p-5 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_14px_34px_-22px_rgba(30,26,22,0.12)] sm:p-6">
        <div className="mb-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1F3B34]">
            Craft Details
          </p>
          <h2 className="mt-0.5 font-display text-xl font-medium text-[#1E1A16]">
            Effort &amp; Positioning
          </h2>
        </div>

        <div className="space-y-5">
          {/* Quantity & Time */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="pricing-qty"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#1E1A16]"
              >
                <Package className="h-3.5 w-3.5 text-[#7A6F62]" aria-hidden="true" />
                Production Quantity
              </label>
              <div className="flex items-center rounded-xl border border-[#E2D8C7] bg-[#FAF7F2]/65 px-3.5 transition focus-within:border-[#B8502C] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#B8502C]/15">
                <input
                  id="pricing-qty"
                  type="number"
                  min="1"
                  max="500"
                  inputMode="numeric"
                  value={quantity}
                  onChange={(event) => onQuantityChange(event.target.value)}
                  className="min-h-[44px] w-full bg-transparent text-sm font-medium text-[#1E1A16] focus:outline-none"
                />
                <span className="shrink-0 text-xs font-medium text-[#7A6F62]">units</span>
              </div>
            </div>

            <div>
              <label
                htmlFor="pricing-hours"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#1E1A16]"
              >
                <Clock className="h-3.5 w-3.5 text-[#7A6F62]" aria-hidden="true" />
                Time Required
              </label>
              <div className="flex items-center rounded-xl border border-[#E2D8C7] bg-[#FAF7F2]/65 px-3.5 transition focus-within:border-[#B8502C] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#B8502C]/15">
                <input
                  id="pricing-hours"
                  type="number"
                  min="0.5"
                  max="200"
                  step="0.5"
                  inputMode="decimal"
                  value={hours}
                  onChange={(event) => onHoursChange(event.target.value)}
                  className="min-h-[44px] w-full bg-transparent text-sm font-medium text-[#1E1A16] focus:outline-none"
                />
                <span className="shrink-0 text-xs font-medium text-[#7A6F62]">hours</span>
              </div>
            </div>
          </div>

          {/* Product Quality */}
          <div>
            <p className="mb-2 text-xs font-semibold text-[#1E1A16]">Product Quality</p>
            <div role="radiogroup" aria-label="Product quality" className="grid grid-cols-3 gap-2.5">
              {QUALITY_OPTIONS.map((option) => {
                const active = quality === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onQualityChange(option.id)}
                    className={cn(
                      'flex flex-col items-start rounded-2xl border p-3 text-left transition-all duration-200 cursor-pointer',
                      active
                        ? 'border-[#1F3B34] bg-[#F1F6F4] shadow-[0_8px_18px_-14px_rgba(31,59,52,0.35)]'
                        : 'border-[#EFE7DB] bg-[#FAF7F2]/65 hover:border-[#D7CCB9] hover:bg-white'
                    )}
                  >
                    <span className="flex w-full items-center justify-between gap-1">
                      <span className="text-xs font-semibold text-[#1E1A16] sm:text-[13px]">
                        {option.label}
                      </span>
                      {active && (
                        <Check className="h-3.5 w-3.5 text-[#1F3B34]" strokeWidth={2.5} aria-hidden="true" />
                      )}
                    </span>
                    <span className="mt-0.5 text-[10px] text-[#7A6F62] sm:text-[11px]">
                      {option.note}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Craft Complexity */}
          <div>
            <p className="mb-2 text-xs font-semibold text-[#1E1A16]">Craft Complexity</p>
            <div role="radiogroup" aria-label="Craft complexity" className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {COMPLEXITY_OPTIONS.map((option) => {
                const active = complexity === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onComplexityChange(option.id)}
                    className={cn(
                      'flex flex-col items-start rounded-2xl border p-3 text-left transition-all duration-200 cursor-pointer',
                      active
                        ? 'border-[#B8502C] bg-[#FCF4F0] shadow-[0_8px_18px_-14px_rgba(184,80,44,0.35)]'
                        : 'border-[#EFE7DB] bg-[#FAF7F2]/65 hover:border-[#D7CCB9] hover:bg-white'
                    )}
                  >
                    <span className="flex w-full items-center justify-between gap-1">
                      <span className="text-xs font-semibold text-[#1E1A16] sm:text-[13px]">
                        {option.label}
                      </span>
                      {active && (
                        <Check className="h-3.5 w-3.5 text-[#B8502C]" strokeWidth={2.5} aria-hidden="true" />
                      )}
                    </span>
                    <span className="mt-0.5 text-[10px] text-[#7A6F62] sm:text-[11px]">
                      {option.note}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Change Product Modal */}
      <Modal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title="Choose a Product"
        description="Select a product from KalaSangam to compare against live category listings."
      >
        <div className="max-h-96 space-y-2.5 overflow-y-auto pr-1">
          {pickerItems.map((item) => {
            const active = (item.dbId || item.id) === (product.dbId || product.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectProduct(item);
                  setPickerOpen(false);
                }}
                className={cn(
                  'flex w-full items-center gap-3.5 rounded-2xl border p-3 text-left transition cursor-pointer',
                  active
                    ? 'border-[#B8502C] bg-[#FCF4F0]'
                    : 'border-[#E8E0D4] bg-white hover:border-[#D7CCB9]'
                )}
              >
                {item.image ? (
                  <ProductImage
                    image={item.images?.length ? item.images : item.image}
                    alt={item.name}
                    className="h-14 w-14 shrink-0 rounded-xl object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#EFE8DC] text-[10px] font-semibold text-[#7A6F62]">
                    Craft
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-lg font-medium text-[#1E1A16]">
                    {item.name}
                  </p>
                  <p className="truncate text-xs text-[#7A6F62]">
                    {item.category} · {item.material}
                  </p>
                </div>
                {active && (
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#B8502C] text-white">
                    <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </Modal>
    </div>
  );
}
