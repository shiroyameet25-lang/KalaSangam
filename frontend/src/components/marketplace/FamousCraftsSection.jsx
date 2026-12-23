import { MapPin, Sparkles, X } from 'lucide-react';
import { FadeUp } from '../common/MotionPrimitives';
import { ProductImage } from '../product/ProductImage';
import { cn } from '../../utils/cn';

/**
 * Data-driven regional famous crafts strip.
 * Clicking a craft card filters the marketplace immediately to that craft's products.
 */
export function FamousCraftsSection({
  region = 'All Regions',
  crafts = [],
  selectedCraftId = null,
  productCounts = {},
  onSelectCraft,
  onClearCraft,
}) {
  if (!crafts.length) return null;

  const isAll = !region || region === 'All Regions';
  const heading = isAll
    ? 'Famous Crafts Across India'
    : `Famous Crafts from ${region}`;
  const subtitle = isAll
    ? 'Signature regional traditions from artisan clusters across all six zones — tap any craft to explore.'
    : `Iconic handmade traditions rooted in ${region} — select a craft to filter the marketplace.`;

  return (
    <section aria-labelledby="famous-crafts-heading" className="space-y-4">
      <FadeUp className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7D5B26]">
            <Sparkles className="h-3.5 w-3.5 text-[#B8502C]" aria-hidden="true" />
            {isAll ? 'Heritage Highlights' : `${region} Heritage`}
          </p>
          <h2
            id="famous-crafts-heading"
            className="mt-1 font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16] sm:text-[26px]"
          >
            {heading}
          </h2>
          <p className="mt-1 text-xs text-[#7A6F62] sm:text-[13px]">{subtitle}</p>
        </div>

        {selectedCraftId && (
          <button
            type="button"
            onClick={onClearCraft}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#B8502C] bg-[#FCF4F0] px-3.5 text-xs font-semibold text-[#963E1F] transition hover:bg-[#F7E6DE] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Show all {isAll ? 'crafts' : region}</span>
          </button>
        )}
      </FadeUp>

      <div className="grid gap-3.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {crafts.map((craft) => {
          const active = selectedCraftId === craft.id;
          const count = productCounts[craft.id] ?? craft.productSlugs?.length ?? 0;
          return (
            <button
              key={craft.id}
              type="button"
              onClick={() => onSelectCraft?.(active ? null : craft)}
              aria-pressed={active}
              className={cn(
                'group flex items-center gap-3 overflow-hidden rounded-[20px] border p-2.5 text-left transition duration-200 cursor-pointer',
                active
                  ? 'border-[#B8502C] bg-[#FCF4F0] shadow-[0_10px_28px_-14px_rgba(184,80,44,0.45)]'
                  : 'border-[#E8E0D4] bg-white hover:-translate-y-0.5 hover:border-[#D7CCB9] hover:shadow-sm'
              )}
            >
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-[14px] bg-[#F2ECE1]">
                <ProductImage
                  image={craft.image}
                  alt={craft.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p
                  className={cn(
                    'truncate font-display text-[15px] font-medium leading-tight',
                    active ? 'text-[#963E1F]' : 'text-[#1E1A16]'
                  )}
                >
                  {craft.name}
                </p>
                <p className="mt-0.5 inline-flex max-w-full items-center gap-1 truncate text-[11px] text-[#7A6F62]">
                  <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span className="truncate">{craft.state}</span>
                </p>
                <p className="mt-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#7D5B26]">
                  {count} {count === 1 ? 'item' : 'items'}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
