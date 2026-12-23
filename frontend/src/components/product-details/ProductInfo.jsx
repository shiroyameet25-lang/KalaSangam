import {
  CheckCircle2,
  Feather,
  Hand,
  Layers,
  MapPin,
  Sparkles,
  User,
} from 'lucide-react';
import { ProductPrice } from './ProductPrice';
import { ProductActions } from './ProductActions';

const HIGHLIGHT_ICONS = [Layers, Hand, Sparkles, Feather, CheckCircle2, User];

export function ProductInfo({
  product,
  isOwnProduct = false,
  saved,
  saveFeedback,
  onToggleSave,
  onContact,
  onBuy,
}) {
  return (
    <div className="space-y-6">
      {/* Title & Summary */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B8502C]">
          {product.categoryLabel}
        </p>
        <h1 className="mt-2 font-display text-3xl font-medium leading-[1.12] tracking-[-0.025em] text-[#1E1A16] sm:text-[40px]">
          {product.name}
        </h1>
        <p className="mt-3 text-[16px] leading-[1.7] text-[#52493F]">
          {product.shortDescription}
        </p>

        {/* Quick Metadata Chips */}
        <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium text-[#52493F]">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E0D4] bg-white px-3 py-1.5">
            <User className="h-3.5 w-3.5 text-[#B8502C]" aria-hidden="true" />
            {product.artisan}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E0D4] bg-white px-3 py-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#1F3B34]" aria-hidden="true" />
            {product.location}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C5D8D0] bg-[#E2ECE8]/75 px-3 py-1.5 text-[#1F3B34]">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            {product.availability}
          </span>
        </div>
      </div>

      {/* Price Block */}
      <ProductPrice
        price={product.price}
        suggestedMin={product.suggestedMin}
        suggestedMax={product.suggestedMax}
      />

      {/* Main Actions */}
      <ProductActions
        productName={product.name}
        isOwnProduct={isOwnProduct}
        saved={saved}
        saveFeedback={saveFeedback}
        onToggleSave={onToggleSave}
        onContact={onContact}
        onBuy={onBuy}
      />

      {/* Key Quick Details Strip */}
      <div className="grid grid-cols-2 gap-3 rounded-[20px] border border-[#EFE7DB] bg-[#FBF8F3] p-4 text-xs sm:grid-cols-2">
        <div>
          <p className="text-[#7A6F62]">Craft Type</p>
          <p className="mt-0.5 text-sm font-semibold text-[#1E1A16]">{product.craftType}</p>
        </div>
        <div>
          <p className="text-[#7A6F62]">Material</p>
          <p className="mt-0.5 text-sm font-semibold text-[#1E1A16]">{product.material}</p>
        </div>
      </div>

      {/* Product Highlights */}
      <div>
        <h2 className="mb-3 font-display text-xl font-medium text-[#1E1A16]">
          Highlights
        </h2>
        <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {product.highlights.map((label, idx) => {
            const Icon = HIGHLIGHT_ICONS[idx % HIGHLIGHT_ICONS.length];
            return (
              <li
                key={label}
                className="flex items-center gap-2 rounded-2xl border border-[#E8E0D4] bg-white px-3 py-2.5 text-xs font-semibold text-[#1E1A16] shadow-[0_2px_8px_-4px_rgba(30,26,22,0.06)]"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#FAF7F2] text-[#B8502C]">
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="leading-tight">{label}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
