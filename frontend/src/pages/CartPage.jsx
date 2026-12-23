import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Minus,
  Plus,
  ShoppingCart,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { SmartShell } from '../components/layout/SmartShell';
import { Button } from '../components/ui/Button';
import { CraftVisualPlaceholder } from '../components/common/CraftVisualPlaceholder';
import { ProductImage } from '../components/product/ProductImage';
import { EmptyState } from '../components/common/EmptyState';
import { useAuth } from '../context/AuthContext';
import { useCommerce } from '../context/CommerceContext';
import { useLanguage } from '../hooks/useLanguage';
import { groupCartByArtisan } from '../services/cartService';
import { FadeUp } from '../components/common/MotionPrimitives';
import { formatINR } from '../utils/formatters';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function CartPage() {
  useDocumentTitle('Your Cart');
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { isAuthenticated, toggleSaved } = useAuth();
  const {
    cartItems,
    cartCount,
    cartUnits,
    cartSubtotal,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    startCartCheckout,
    showToast,
  } = useCommerce();

  const grouped = groupCartByArtisan(cartItems);

  const handleSaveForLater = (item) => {
    toggleSaved(item.productId);
    removeFromCart(item.productId);
    showToast(t('common.saved'), 'info');
  };

  const handleProceed = () => {
    const draft = startCartCheckout();
    if (!draft) return;
    navigate(isAuthenticated ? '/buyer/checkout' : '/login/buyer');
  };

  return (
    <SmartShell title={t('cart.title')} subtitle={t('cart.subtitle')}>
      <div className="mx-auto max-w-6xl space-y-8 py-4 sm:py-6">
        {/* Header */}
        <FadeUp className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E8E0D4] pb-6">
          <div>
            <Button to="/marketplace" variant="ghost" size="sm" leftIcon={ArrowLeft} className="mb-2 -ml-3">
              {t('common.backToMarketplace')}
            </Button>
            <h1 className="font-display text-3xl font-medium tracking-[-0.025em] text-[#1E1A16] sm:text-4xl">
              {t('cart.title')}
            </h1>
            <p className="mt-1 text-sm text-[#52493F]">{t('cart.subtitle')}</p>
          </div>
          {cartItems.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="text-xs font-semibold text-[#963E1F] underline-offset-4 hover:underline cursor-pointer"
            >
              {t('cart.clearCart')}
            </button>
          )}
        </FadeUp>

        {cartItems.length === 0 ? (
          <EmptyState
            icon={ShoppingCart}
            title={t('cart.emptyTitle')}
            description={t('cart.emptyDesc')}
            actionLabel={t('cart.continueShopping')}
            actionTo="/marketplace"
          />
        ) : (
          <div className="grid items-start gap-8 lg:grid-cols-12">
            {/* Grouped by Artisan */}
            <div className="space-y-6 lg:col-span-8">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7A6F62]">
                {t('cart.groupedByArtisan')} · {t('cart.itemsCount', { count: cartCount })}
              </p>

              {grouped.map((group) => (
                <section
                  key={group.artisanId}
                  className="overflow-hidden rounded-[24px] border border-[#E8E0D4] bg-white"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE8DC] bg-[#FAF7F2] px-5 py-3.5">
                    <Link
                      to={`/artisan/${group.artisanId}`}
                      className="font-display text-lg font-medium text-[#1E1A16] hover:text-[#963E1F]"
                    >
                      {group.artisanName}
                    </Link>
                    <span className="text-xs font-medium text-[#52493F]">
                      {t('cart.artisanSubtotal')}:{' '}
                      <strong className="text-[#1E1A16]">
                        {formatINR(group.artisanSubtotal)}
                      </strong>
                    </span>
                  </div>

                  <div className="divide-y divide-[#F2ECE1]">
                    {group.items.map((item) => (
                      <article
                        key={item.productId}
                        className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start"
                      >
                        <Link
                          to={`/marketplace/product/${item.productId}`}
                          className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-[#F2ECE1]"
                        >
                          {item.productImage ? (
                            <ProductImage
                              image={item.productImage}
                              alt={item.productName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <CraftVisualPlaceholder compact />
                          )}
                        </Link>

                        <div className="min-w-0 flex-1 space-y-2">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <Link
                                to={`/marketplace/product/${item.productId}`}
                                className="font-display text-xl font-medium leading-snug text-[#1E1A16] hover:text-[#963E1F]"
                              >
                                {item.productName}
                              </Link>
                              <p className="mt-0.5 text-xs text-[#7A6F62]">
                                {group.artisanName} · {t('cart.moqLabel')}: {item.moq} ·{' '}
                                {t('cart.availableLabel')}: {item.availableStock}
                              </p>
                            </div>

                            <div className="text-right">
                              <p className="font-display text-xl font-medium text-[#1E1A16]">
                                {formatINR(item.subtotal)}
                              </p>
                              <p className="text-xs text-[#7A6F62]">
                                {formatINR(item.unitPrice)} × {item.quantity}
                              </p>
                            </div>
                          </div>

                          {item.isBulkApplied && (
                            <p className="inline-flex items-center gap-1 rounded-full bg-[#E2ECE8] px-2.5 py-0.5 text-[11px] font-semibold text-[#1F3B34]">
                              <Sparkles className="h-3 w-3" aria-hidden="true" />
                              {t('cart.bulkAppliedTag')} ·{' '}
                              {t('product.youSavePerPiece', {
                                amount: formatINR(item.savingsPerUnit),
                              })}
                            </p>
                          )}

                          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                            {/* Inline quantity stepper */}
                            <div className="inline-flex items-center overflow-hidden rounded-full border border-[#D7CCB9] bg-[#FAF7F2]">
                              <button
                                type="button"
                                aria-label={t('product.decreaseQty')}
                                onClick={() =>
                                  updateCartQuantity(item.productId, item.quantity - 1)
                                }
                                className="flex h-9 w-9 items-center justify-center text-[#1E1A16] transition hover:bg-[#EFE8DC] cursor-pointer"
                              >
                                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <span className="min-w-[40px] px-2 text-center text-sm font-semibold text-[#1E1A16]">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label={t('product.increaseQty')}
                                onClick={() =>
                                  updateCartQuantity(item.productId, item.quantity + 1)
                                }
                                className="flex h-9 w-9 items-center justify-center text-[#1E1A16] transition hover:bg-[#EFE8DC] cursor-pointer"
                              >
                                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>

                            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                              <button
                                type="button"
                                onClick={() => handleSaveForLater(item)}
                                className="inline-flex items-center gap-1 text-[#52493F] transition hover:text-[#1F3B34] cursor-pointer"
                              >
                                <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{t('cart.saveForLater')}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => removeFromCart(item.productId)}
                                className="inline-flex items-center gap-1 text-[#963E1F] transition hover:underline cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{t('cart.remove')}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            {/* Sticky Summary Sidebar */}
            <aside className="rounded-[24px] border border-[#E5D8C5] bg-white p-6 shadow-[0_14px_38px_-22px_rgba(30,26,22,0.14)] lg:col-span-4 lg:sticky lg:top-[96px]">
              <h2 className="font-display text-2xl font-medium text-[#1E1A16]">
                {t('cart.summaryTitle')}
              </h2>

              <dl className="mt-5 space-y-3 border-b border-[#EFE8DC] pb-4 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-[#52493F]">{t('cart.numberOfItems')}</dt>
                  <dd className="font-semibold text-[#1E1A16]">
                    {cartCount} ({t('cart.unitsCount', { count: cartUnits })})
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#52493F]">{t('cart.itemsSubtotal')}</dt>
                  <dd className="font-semibold text-[#1E1A16]">{formatINR(cartSubtotal)}</dd>
                </div>
              </dl>

              <div className="mt-4 flex items-baseline justify-between">
                <span className="text-sm font-semibold text-[#1E1A16]">
                  {t('cart.grandTotal')}
                </span>
                <span className="font-display text-3xl font-medium tracking-[-0.02em] text-[#1E1A16]">
                  {formatINR(cartSubtotal)}
                </span>
              </div>

              <p className="mt-3 text-[11px] leading-relaxed text-[#7A6F62]">
                {t('cart.shippingNote')}
              </p>

              <div className="mt-6 space-y-2.5">
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  rightIcon={ArrowRight}
                  onClick={handleProceed}
                  className="w-full"
                >
                  {t('cart.proceedToCheckout')}
                </Button>
                <Button
                  to="/marketplace"
                  variant="outline"
                  size="md"
                  className="w-full"
                >
                  {t('cart.continueShopping')}
                </Button>
              </div>
            </aside>
          </div>
        )}
      </div>
    </SmartShell>
  );
}
