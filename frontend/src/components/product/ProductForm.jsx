import { Loader2, Sparkles } from 'lucide-react';
import { FormSection } from './FormSection';
import { CRAFT_TYPE_SUGGESTIONS } from '../../data/dummyData';
import { cn } from '../../utils/cn';

const inputBase =
  'min-h-[46px] w-full rounded-2xl border bg-[#FAF7F2]/60 px-4 text-[15px] text-[#1E1A16] placeholder:text-[#9C9182] transition focus:bg-white focus:outline-none focus:ring-2';

const validState = 'border-[#E2D8C7] focus:border-[#B8502C] focus:ring-[#B8502C]/15';
const errorState = 'border-[#B8502C] bg-[#FFF8F5] focus:border-[#B8502C] focus:ring-[#B8502C]/20';

const selectArrow =
  'cursor-pointer appearance-none bg-[url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20width%3D%2716%27%20height%3D%2716%27%20viewBox%3D%270%200%2024%2024%27%20fill%3D%27none%27%20stroke%3D%27%2352493F%27%20stroke-width%3D%272%27%20stroke-linecap%3D%27round%27%20stroke-linejoin%3D%27round%27%3E%3Cpath%20d%3D%27m6%209%206%206%206-6%27/%3E%3C/svg%3E")] bg-[length:16px] bg-[position:right_14px_center] bg-no-repeat pr-10';

const REGIONS = [
  'West India',
  'North India',
  'East India',
  'South India',
  'Central India',
  'Northeast India',
];

const UNIT_OPTIONS = ['piece', 'set', 'pair', 'meter', 'box', 'kg'];

function FieldLabel({ htmlFor, children, required, hint }) {
  return (
    <div className="mb-1.5 flex items-baseline justify-between gap-2">
      <label htmlFor={htmlFor} className="text-[13px] font-semibold text-[#1E1A16]">
        {children}
        {required && (
          <span className="ml-1 text-[#B8502C]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {hint && <span className="text-[11px] text-[#7A6F62]">{hint}</span>}
    </div>
  );
}

export function ProductForm({
  form,
  errors,
  categories = [],
  onChange,
  onGenerateDescription,
  isGeneratingDesc,
}) {
  const selectedCategoryObj = categories.find(
    (cat) =>
      cat.name === form.category ||
      cat.slug === form.category ||
      cat.dbId === form.categoryDbId
  );
  const subcategoryOptions = selectedCategoryObj?.subcategoryRecords || [];

  return (
    <FormSection
      id="section-details"
      eyebrow="Step 1 · Basics"
      title="Product Details"
      description="Provide complete, honest details about your craft. Required fields must be filled before publishing live."
    >
      <div className="space-y-5">
        {/* Product Name */}
        <div>
          <FieldLabel htmlFor="product-name" required>
            Product Name
          </FieldLabel>
          <input
            id="product-name"
            type="text"
            value={form.name}
            onChange={(event) => onChange('name', event.target.value)}
            placeholder="e.g. Handwoven Cotton Dupatta"
            aria-invalid={Boolean(errors.name)}
            className={cn(inputBase, errors.name ? errorState : validState)}
          />
          {errors.name && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-[#B8502C]">
              {errors.name}
            </p>
          )}
        </div>

        {/* Category + Subcategory */}
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <FieldLabel htmlFor="product-category" required>
              Category
            </FieldLabel>
            <select
              id="product-category"
              value={form.category}
              onChange={(event) => {
                const nextName = event.target.value;
                const matched = categories.find((c) => c.name === nextName || c.slug === nextName);
                onChange('category', matched?.name || nextName);
                onChange('categoryDbId', matched?.dbId || '');
                onChange('subcategory', '');
                onChange('subcategoryDbId', '');
              }}
              aria-invalid={Boolean(errors.category)}
              className={cn(
                inputBase,
                selectArrow,
                errors.category ? errorState : validState,
                !form.category && 'text-[#9C9182]'
              )}
            >
              <option value="">Select a category</option>
              {categories.map((category) => (
                <option key={category.dbId || category.slug} value={category.name} className="text-[#1E1A16]">
                  {category.name}
                </option>
              ))}
            </select>
            {errors.category && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-[#B8502C]">
                {errors.category}
              </p>
            )}
          </div>

          <div>
            <FieldLabel htmlFor="product-subcategory" hint="Optional">
              Subcategory
            </FieldLabel>
            <select
              id="product-subcategory"
              value={form.subcategoryDbId || ''}
              disabled={!subcategoryOptions.length}
              onChange={(event) => {
                const nextId = event.target.value;
                const sub = subcategoryOptions.find((s) => s.id === nextId);
                onChange('subcategoryDbId', nextId);
                onChange('subcategory', sub?.name || '');
              }}
              className={cn(
                inputBase,
                selectArrow,
                validState,
                (!form.subcategoryDbId || !subcategoryOptions.length) && 'text-[#9C9182]',
                !subcategoryOptions.length && 'opacity-70'
              )}
            >
              <option value="">
                {subcategoryOptions.length ? 'Select a subcategory' : 'Choose category first'}
              </option>
              {subcategoryOptions.map((sub) => (
                <option key={sub.id} value={sub.id} className="text-[#1E1A16]">
                  {sub.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Material + Color */}
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <FieldLabel htmlFor="product-material" required hint="Primary materials">
              Material
            </FieldLabel>
            <input
              id="product-material"
              type="text"
              value={form.material}
              onChange={(event) => onChange('material', event.target.value)}
              placeholder="e.g. Organic Cotton, Natural Indigo"
              aria-invalid={Boolean(errors.material)}
              className={cn(inputBase, errors.material ? errorState : validState)}
            />
            {errors.material && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-[#B8502C]">
                {errors.material}
              </p>
            )}
          </div>

          <div>
            <FieldLabel htmlFor="product-color" hint="Dominant shade(s)">
              Color
            </FieldLabel>
            <input
              id="product-color"
              type="text"
              value={form.color}
              onChange={(event) => onChange('color', event.target.value)}
              placeholder="e.g. Terracotta, Indigo, Ivory"
              className={cn(inputBase, validState)}
            />
          </div>
        </div>

        {/* Craft Technique */}
        <div>
          <FieldLabel htmlFor="product-craft-type" hint="Choose or type your technique">
            Craft Technique
          </FieldLabel>
          <input
            id="product-craft-type"
            type="text"
            value={form.craftType}
            onChange={(event) => onChange('craftType', event.target.value)}
            placeholder="e.g. Handwoven, Block Printed"
            className={cn(inputBase, validState)}
          />
          <div className="mt-2.5 flex flex-wrap gap-2">
            {CRAFT_TYPE_SUGGESTIONS.map((chip) => {
              const selected = form.craftType.toLowerCase() === chip.toLowerCase();
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() => onChange('craftType', chip)}
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-xs font-medium transition cursor-pointer',
                    selected
                      ? 'border-[#1E1A16] bg-[#1E1A16] text-white'
                      : 'border-[#E2D8C7] bg-[#FAF7F2] text-[#52493F] hover:border-[#B8502C] hover:text-[#1E1A16]'
                  )}
                >
                  {chip}
                </button>
              );
            })}
          </div>
        </div>

        {/* Description */}
        <div>
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="product-description" className="text-[13px] font-semibold text-[#1E1A16]">
              Description
              <span className="ml-1 text-[#B8502C]" aria-hidden="true">
                *
              </span>
            </label>
            <button
              type="button"
              onClick={onGenerateDescription}
              disabled={isGeneratingDesc}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#EBCAB9] bg-[#F7E6DE]/80 px-3.5 text-xs font-semibold text-[#963E1F] transition hover:bg-[#F7E6DE] disabled:opacity-65 cursor-pointer"
            >
              {isGeneratingDesc ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>Drafting…</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Draft from Details</span>
                </>
              )}
            </button>
          </div>
          <textarea
            id="product-description"
            rows={4}
            value={form.description}
            onChange={(event) => onChange('description', event.target.value)}
            placeholder="Describe your product, materials, traditional technique and what makes it special…"
            aria-invalid={Boolean(errors.description)}
            className={cn(
              'w-full resize-y rounded-2xl border bg-[#FAF7F2]/60 px-4 py-3 text-[15px] leading-relaxed text-[#1E1A16] placeholder:text-[#9C9182] transition focus:bg-white focus:outline-none focus:ring-2',
              errors.description ? errorState : validState
            )}
          />
          {errors.description && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-[#B8502C]">
              {errors.description}
            </p>
          )}
        </div>

        {/* Price, Currency, Unit, MOQ, Stock */}
        <div className="rounded-2xl border border-[#E8E0D4] bg-[#FAF7F2]/65 p-4">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1F3B34]">
            Direct Pricing &amp; Inventory
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <FieldLabel htmlFor="product-price" required>
                Selling Price (₹)
              </FieldLabel>
              <input
                id="product-price"
                type="number"
                min="1"
                step="1"
                inputMode="numeric"
                value={form.price}
                onChange={(event) => onChange('price', event.target.value)}
                placeholder="e.g. 1450"
                aria-invalid={Boolean(errors.price)}
                className={cn(inputBase, 'bg-white', errors.price ? errorState : validState)}
              />
              {errors.price && (
                <p role="alert" className="mt-1 text-xs font-medium text-[#B8502C]">
                  {errors.price}
                </p>
              )}
            </div>

            <div>
              <FieldLabel htmlFor="product-unit">Currency / Unit</FieldLabel>
              <div className="flex gap-2">
                <span className="flex min-h-[46px] items-center rounded-2xl border border-[#E2D8C7] bg-[#F2ECE1] px-3 text-xs font-bold text-[#52493F]">
                  INR
                </span>
                <select
                  id="product-unit"
                  value={form.unitLabel || 'piece'}
                  onChange={(event) => onChange('unitLabel', event.target.value)}
                  className={cn(inputBase, selectArrow, 'bg-white text-sm', validState)}
                >
                  {UNIT_OPTIONS.map((unit) => (
                    <option key={unit} value={unit}>
                      per {unit}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <FieldLabel htmlFor="product-moq" required hint="Min order">
                MOQ
              </FieldLabel>
              <input
                id="product-moq"
                type="number"
                min="1"
                step="1"
                inputMode="numeric"
                value={form.moq}
                onChange={(event) => onChange('moq', event.target.value)}
                placeholder="1"
                aria-invalid={Boolean(errors.moq)}
                className={cn(inputBase, 'bg-white', errors.moq ? errorState : validState)}
              />
              {errors.moq && (
                <p role="alert" className="mt-1 text-xs font-medium text-[#B8502C]">
                  {errors.moq}
                </p>
              )}
            </div>

            <div>
              <FieldLabel htmlFor="product-stock" required hint="Available qty">
                Stock
              </FieldLabel>
              <input
                id="product-stock"
                type="number"
                min="0"
                step="1"
                inputMode="numeric"
                value={form.stock}
                onChange={(event) => onChange('stock', event.target.value)}
                placeholder="10"
                aria-invalid={Boolean(errors.stock)}
                className={cn(inputBase, 'bg-white', errors.stock ? errorState : validState)}
              />
              {errors.stock && (
                <p role="alert" className="mt-1 text-xs font-medium text-[#B8502C]">
                  {errors.stock}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Origin / Region / Production Time */}
        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <FieldLabel htmlFor="product-origin" hint="Village / City / State">
              Origin
            </FieldLabel>
            <input
              id="product-origin"
              type="text"
              value={form.origin}
              onChange={(event) => onChange('origin', event.target.value)}
              placeholder="e.g. Bhuj, Gujarat"
              className={cn(inputBase, validState)}
            />
          </div>

          <div>
            <FieldLabel htmlFor="product-region">Region</FieldLabel>
            <select
              id="product-region"
              value={form.region || 'West India'}
              onChange={(event) => onChange('region', event.target.value)}
              className={cn(inputBase, selectArrow, validState)}
            >
              {REGIONS.map((region) => (
                <option key={region} value={region}>
                  {region}
                </option>
              ))}
            </select>
          </div>

          <div>
            <FieldLabel htmlFor="product-production-time" hint="e.g. 5–7 days">
              Production Time
            </FieldLabel>
            <input
              id="product-production-time"
              type="text"
              value={form.productionTime}
              onChange={(event) => onChange('productionTime', event.target.value)}
              placeholder="e.g. 5–7 days"
              className={cn(inputBase, validState)}
            />
          </div>
        </div>

        {/* Dimensions & Weight */}
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <FieldLabel htmlFor="dim-length" hint="In cm (optional)">
              Dimensions
            </FieldLabel>
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <input
                  id="dim-length"
                  type="number"
                  min="0"
                  step="0.1"
                  inputMode="decimal"
                  value={form.length}
                  onChange={(event) => onChange('length', event.target.value)}
                  placeholder="Length"
                  aria-label="Length in centimeters"
                  className={cn(inputBase, 'px-3 text-sm', validState)}
                />
                <span className="mt-1 block text-center text-[10px] font-medium text-[#7A6F62]">
                  L (cm)
                </span>
              </div>
              <div>
                <input
                  id="dim-width"
                  type="number"
                  min="0"
                  step="0.1"
                  inputMode="decimal"
                  value={form.width}
                  onChange={(event) => onChange('width', event.target.value)}
                  placeholder="Width"
                  aria-label="Width in centimeters"
                  className={cn(inputBase, 'px-3 text-sm', validState)}
                />
                <span className="mt-1 block text-center text-[10px] font-medium text-[#7A6F62]">
                  W (cm)
                </span>
              </div>
              <div>
                <input
                  id="dim-height"
                  type="number"
                  min="0"
                  step="0.1"
                  inputMode="decimal"
                  value={form.height}
                  onChange={(event) => onChange('height', event.target.value)}
                  placeholder="Height"
                  aria-label="Height in centimeters"
                  className={cn(inputBase, 'px-3 text-sm', validState)}
                />
                <span className="mt-1 block text-center text-[10px] font-medium text-[#7A6F62]">
                  H (cm)
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <FieldLabel htmlFor="product-weight" hint="Optional">
              Weight
            </FieldLabel>
            <div className="flex overflow-hidden rounded-2xl border border-[#E2D8C7] bg-[#FAF7F2]/60 focus-within:border-[#B8502C] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#B8502C]/15">
              <input
                id="product-weight"
                type="number"
                min="0"
                step="1"
                inputMode="decimal"
                value={form.weight}
                onChange={(event) => onChange('weight', event.target.value)}
                placeholder="e.g. 250"
                className="min-h-[46px] w-full bg-transparent px-4 text-[15px] text-[#1E1A16] placeholder:text-[#9C9182] focus:outline-none"
              />
              <div className="flex shrink-0 items-center border-l border-[#E2D8C7] bg-white/70 p-1">
                {['g', 'kg'].map((unit) => (
                  <button
                    key={unit}
                    type="button"
                    onClick={() => onChange('weightUnit', unit)}
                    className={cn(
                      'min-h-[34px] rounded-xl px-3 text-xs font-semibold transition cursor-pointer',
                      form.weightUnit === unit
                        ? 'bg-[#1E1A16] text-white'
                        : 'text-[#52493F] hover:text-[#1E1A16]'
                    )}
                  >
                    {unit}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Customization + Care Instructions */}
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2.5">
            <label className="flex cursor-pointer items-center gap-2.5 rounded-2xl border border-[#E2D8C7] bg-[#FAF7F2]/60 px-4 py-3 text-sm font-semibold text-[#1E1A16]">
              <input
                type="checkbox"
                checked={Boolean(form.customizationAvailable)}
                onChange={(event) => onChange('customizationAvailable', event.target.checked)}
                className="h-4 w-4 accent-[#B8502C]"
              />
              <span>Customization available for buyers</span>
            </label>
            {form.customizationAvailable && (
              <input
                type="text"
                value={form.customizationNotes || ''}
                onChange={(event) => onChange('customizationNotes', event.target.value)}
                placeholder="e.g. Custom colors, sizes, or gift packaging"
                className={cn(inputBase, 'text-sm', validState)}
              />
            )}
          </div>

          <div>
            <FieldLabel htmlFor="product-care" hint="Optional">
              Care Instructions
            </FieldLabel>
            <input
              id="product-care"
              type="text"
              value={form.careInstructions}
              onChange={(event) => onChange('careInstructions', event.target.value)}
              placeholder="e.g. Gentle hand wash in cold water"
              className={cn(inputBase, validState)}
            />
          </div>
        </div>
      </div>
    </FormSection>
  );
}
