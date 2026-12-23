import { IndianRupee, Lightbulb } from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../../data/dummyData';

const fieldClass =
  'min-h-[44px] w-full rounded-xl border border-[#E2D8C7] bg-[#FAF7F2]/65 px-3.5 text-sm text-[#1E1A16] placeholder:text-[#9C9182] transition focus:border-[#B8502C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B8502C]/15';

/**
 * Compact editable product context panel plus quiet AI Assistant Tip card.
 */
export function ProductInfoPanel({ product, onChange }) {
  return (
    <div className="space-y-4">
      <section className="rounded-[24px] border border-[#E8E0D4] bg-white p-5 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_14px_34px_-22px_rgba(30,26,22,0.12)] sm:p-6">
        <div className="mb-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1F3B34]">
            Product Context
          </p>
          <h2 className="mt-0.5 font-display text-xl font-medium text-[#1E1A16]">
            Quick Product Details
          </h2>
          <p className="mt-1 text-xs text-[#7A6F62]">
            Pre-filled from your craft profile — edit anytime.
          </p>
        </div>

        <div className="space-y-3.5">
          <div>
            <label htmlFor="ctx-name" className="mb-1 block text-xs font-semibold text-[#1E1A16]">
              Product Name
            </label>
            <input
              id="ctx-name"
              type="text"
              value={product.name}
              onChange={(event) => onChange('name', event.target.value)}
              placeholder="e.g. Handwoven Cotton Dupatta"
              className={fieldClass}
            />
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="ctx-category" className="mb-1 block text-xs font-semibold text-[#1E1A16]">
                Category
              </label>
              <select
                id="ctx-category"
                value={product.category}
                onChange={(event) => onChange('category', event.target.value)}
                className={fieldClass}
              >
                {PRODUCT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ctx-price" className="mb-1 block text-xs font-semibold text-[#1E1A16]">
                Price (₹)
              </label>
              <div className="flex items-center rounded-xl border border-[#E2D8C7] bg-[#FAF7F2]/65 px-3 transition focus-within:border-[#B8502C] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#B8502C]/15">
                <IndianRupee className="h-3.5 w-3.5 text-[#7A6F62]" aria-hidden="true" />
                <input
                  id="ctx-price"
                  type="number"
                  min="0"
                  inputMode="numeric"
                  value={product.price}
                  onChange={(event) => onChange('price', event.target.value)}
                  className="min-h-[42px] w-full bg-transparent pl-1.5 text-sm font-medium text-[#1E1A16] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="ctx-material" className="mb-1 block text-xs font-semibold text-[#1E1A16]">
                Material
              </label>
              <input
                id="ctx-material"
                type="text"
                value={product.material}
                onChange={(event) => onChange('material', event.target.value)}
                placeholder="e.g. 100% Cotton"
                className={fieldClass}
              />
            </div>

            <div>
              <label htmlFor="ctx-craft" className="mb-1 block text-xs font-semibold text-[#1E1A16]">
                Craft Type
              </label>
              <input
                id="ctx-craft"
                type="text"
                value={product.craftType}
                onChange={(event) => onChange('craftType', event.target.value)}
                placeholder="e.g. Handloom Weaving"
                className={fieldClass}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Subtle AI Assistant Tip Card */}
      <aside className="rounded-[20px] border border-[#EFE5D1] bg-[#FCF9F2] p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F4EBD9] text-[#7D5B26]">
            <Lightbulb className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7D5B26]">
              Tip
            </p>
            <p className="mt-1 text-[13px] leading-relaxed text-[#52493F]">
              Mention your material, size, traditional technique and what makes your
              product special for a better catalog.
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}
