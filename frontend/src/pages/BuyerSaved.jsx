import { Link } from 'react-router-dom';
import { ArrowRight, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/common/EmptyState';
import { CraftVisualPlaceholder } from '../components/common/CraftVisualPlaceholder';
import { ProductImage } from '../components/product/ProductImage';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { useCommerce } from '../context/CommerceContext';
import { formatINR } from '../utils/formatters';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLanguage } from '../hooks/useLanguage';

export function BuyerSaved() {
  useDocumentTitle('Saved Crafts');
  const { t } = useLanguage();
  const { savedIds, toggleSaved } = useAuth();
  const { products } = useCatalog();
  const { addToCart } = useCommerce();

  const savedProducts = products.filter(
    (p) => savedIds.includes(p.slug) || savedIds.includes(p.id) || savedIds.includes(p.dbId)
  );

  return (
    <Layout>
      <div className="mx-auto max-w-7xl space-y-8 px-5 py-10 sm:px-8 sm:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E8E0D4] pb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E2ECE8] px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#1F3B34]">
              <Heart className="h-3 w-3 fill-[#1F3B34]" aria-hidden="true" />
              {t('buyer.savedBadge')}
            </span>
            <h1 className="mt-3 font-display text-3xl font-medium text-[#1E1A16] sm:text-4xl">
              {t('buyer.savedTitle')}
            </h1>
            <p className="mt-1 text-sm text-[#52493F]">
              {t('buyer.savedSub')}
            </p>
          </div>
          <Button to="/marketplace" variant="outline" size="sm" rightIcon={ArrowRight}>
            {t('hero.ctaSecondary')}
          </Button>
        </div>

        {savedProducts.length === 0 ? (
          <EmptyState
            title={t('buyer.noSavedTitle')}
            description={t('buyer.noSavedDesc')}
            actionLabel={t('deals.browseMarketplace')}
            actionTo="/marketplace"
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {savedProducts.map((product) => (
              <article
                key={product.id}
                className="flex flex-col overflow-hidden rounded-[22px] border border-[#E8E0D4] bg-white"
              >
                <Link
                  to={`/marketplace/product/${product.slug || product.id}`}
                  className="aspect-[4/3.4] overflow-hidden bg-[#F2ECE1]"
                >
                  {product.image ? (
                    <ProductImage
                      image={product.images?.length ? product.images : product.image}
                      alt={product.name}
                      className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                  ) : (
                    <CraftVisualPlaceholder
                      categoryId={product.categoryId}
                      subcategory={product.subcategory}
                      productName={product.name}
                      state={product.state}
                    />
                  )}
                </Link>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#B8502C]">
                    {product.homeCategory || product.category}
                  </p>
                  <Link to={`/marketplace/product/${product.slug || product.id}`} className="mt-1">
                    <h2 className="font-display text-xl font-medium text-[#1E1A16] hover:text-[#963E1F]">
                      {product.name}
                    </h2>
                  </Link>
                  <Link
                    to={`/artisan/${product.artisanSlug}`}
                    className="mt-1 text-xs text-[#7A6F62] hover:underline"
                  >
                    {product.artisanName} · {product.location}
                  </Link>
                  <p className="mt-3 text-lg font-semibold text-[#1E1A16]">
                    {formatINR(product.price)}
                  </p>

                  <div className="mt-auto flex items-center gap-2 pt-4">
                    <Button
                      to="/buyer/cart"
                      variant="secondary"
                      size="sm"
                      leftIcon={ShoppingBag}
                      className="flex-1 bg-[#1F3B34] text-white hover:bg-[#172C26]"
                      onClick={() => addToCart(product, product.moq || 1)}
                    >
                      {t('buyer.orderDemo')}
                    </Button>
                    <button
                      type="button"
                      onClick={() => toggleSaved(product.id)}
                      aria-label={`${t('common.remove')} ${product.name}`}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E8E0D4] text-[#7A6F62] transition hover:border-[#B8502C] hover:text-[#B8502C] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
