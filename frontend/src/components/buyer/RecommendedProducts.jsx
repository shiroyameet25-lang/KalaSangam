import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../marketplace/ProductCard';
import { useCatalog } from '../../context/CatalogContext';
import { FadeUp } from '../common/MotionPrimitives';

const INTEREST_TO_CATEGORIES = {
  Handloom: ['Handloom', 'Textiles'],
  Pottery: ['Pottery', 'Ceramics'],
  Embroidery: ['Embroidery', 'Paintings'],
  Woodcraft: ['Wood', 'Woodcraft'],
  Metalcraft: ['Metal', 'Home'],
  'Tribal Art': ['Paintings', 'Metal', 'Home'],
  Textiles: ['Textiles', 'Handloom'],
  Jewelry: ['Jewelry', 'Jewellery'],
};

export function RecommendedProducts({ interests = [], savedIds = [], onToggleSave }) {
  const { products } = useCatalog();

  const recommended = useMemo(() => {
    if (!interests.length) {
      return products.slice(0, 4);
    }
    const keywords = interests.flatMap((key) => INTEREST_TO_CATEGORIES[key] || [key]);
    const matched = products.filter((p) =>
      keywords.some(
        (kw) =>
          String(p.homeCategory || '').toLowerCase().includes(kw.toLowerCase()) ||
          String(p.category || '').toLowerCase().includes(kw.toLowerCase())
      )
    );
    if (matched.length >= 4) return matched.slice(0, 4);
    const remainder = products.filter((p) => !matched.some((m) => m.id === p.id));
    return [...matched, ...remainder].slice(0, 4);
  }, [interests, products]);

  const reasonLabel =
    interests.length >= 2
      ? `Because you love ${interests[0]} & ${interests[1]}`
      : interests.length === 1
        ? `Because you love ${interests[0]}`
        : 'Curated picks from across India';

  return (
    <FadeUp className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1F3B34]">
            {reasonLabel}
          </p>
          <h2 className="mt-1 font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16] sm:text-[28px]">
            Recommended For You
          </h2>
        </div>
        <Link
          to="/marketplace"
          className="text-xs font-semibold text-[#1F3B34] underline-offset-4 hover:underline"
        >
          See All Crafts →
        </Link>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {recommended.map((product) => (
          <ProductCard
            key={`rec-${product.id}`}
            product={product}
            isFavorite={savedIds.includes(product.id) || savedIds.includes(product.slug)}
            onToggleFavorite={onToggleSave}
          />
        ))}
      </div>
    </FadeUp>
  );
}
