import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calculator,
  Edit3,
  Eye,
  EyeOff,
  Languages,
  PlusCircle,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { Button } from '../components/ui/Button';
import { CraftVisualPlaceholder } from '../components/common/CraftVisualPlaceholder';
import { ProductImage } from '../components/product/ProductImage';
import { Badge } from '../components/ui/Badge';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { useCommerce } from '../context/CommerceContext';
import { formatINR } from '../utils/formatters';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLanguage } from '../hooks/useLanguage';

export function MyProducts() {
  useDocumentTitle('My Products');
  const { t } = useLanguage();
  const { user } = useAuth();
  const { products, updateProduct, deleteProduct, loading } = useCatalog();
  const { showToast } = useCommerce();
  const artisanSlug = user?.artisanSlug || '';

  const [busyId, setBusyId] = useState(null);
  const [stockDrafts, setStockDrafts] = useState({});

  const myProducts = products.filter(
    (item) =>
      (user?.id && item.sellerUserId === user.id) ||
      (artisanSlug && item.artisanSlug === artisanSlug)
  );

  const handleTogglePublish = async (product) => {
    if (!product.dbId) return;
    const nextStatus = product.dbStatus === 'draft' || product.dbStatus === 'archived'
      ? 'published'
      : 'draft';
    setBusyId(product.dbId);
    try {
      await updateProduct(product.dbId, { status: nextStatus });
      showToast?.(
        nextStatus === 'published' ? 'Listing published live.' : 'Listing moved to Draft.',
        'success'
      );
    } catch (err) {
      showToast?.(err?.message || 'Could not update listing status.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveStock = async (product) => {
    if (!product.dbId) return;
    const raw = stockDrafts[product.dbId];
    const nextStock = Number(raw);
    if (!Number.isInteger(nextStock) || nextStock < 0) {
      showToast?.('Enter a valid non-negative stock quantity.', 'error');
      return;
    }
    setBusyId(product.dbId);
    try {
      await updateProduct(product.dbId, { stock: nextStock });
      showToast?.(`Stock updated to ${nextStock}.`, 'success');
    } catch (err) {
      showToast?.(err?.message || 'Could not update stock.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (product) => {
    if (!product.dbId) return;
    if (!window.confirm(`Permanently delete "${product.name}"?`)) return;
    setBusyId(product.dbId);
    try {
      await deleteProduct(product.dbId);
      showToast?.('Product deleted.', 'info');
    } catch (err) {
      showToast?.(err?.message || 'Could not delete product.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <DashboardLayout
      title={t('nav.myProducts')}
      subtitle={t('dashboard.myProductsSubtitle')}
    >
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-[#52493F]">
            {t('dashboard.myProductsSummary', { count: myProducts.length, name: user?.name || '' })}
          </p>
          <Button to="/add-product" variant="primary" size="md" leftIcon={PlusCircle}>
            {t('dashboard.addNewProduct')}
          </Button>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-80 animate-pulse rounded-[22px] bg-[#EFE8DC]" />
            ))}
          </div>
        ) : myProducts.length === 0 ? (
          <div className="rounded-[24px] border border-dashed border-[#D7CCB9] bg-white px-6 py-14 text-center">
            <h2 className="font-display text-2xl font-medium text-[#1E1A16]">
              No products in your store yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#7A6F62]">
              Create your first craft listing to manage inventory, publish live, and accept direct or negotiated orders.
            </p>
            <div className="mt-5">
              <Button to="/add-product" variant="primary" size="md" leftIcon={PlusCircle}>
                Add First Product
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {myProducts.map((product) => {
              const isDraft = product.dbStatus === 'draft' || product.dbStatus === 'archived';
              const detailKey = product.slug || product.id;
              const stockVal = stockDrafts[product.dbId] ?? String(product.stock ?? 0);
              return (
                <article
                  key={product.dbId || product.id}
                  className="flex flex-col overflow-hidden rounded-[22px] border border-[#E8E0D4] bg-white shadow-[0_10px_28px_-20px_rgba(30,26,22,0.16)]"
                >
                  <Link
                    to={`/marketplace/product/${detailKey}`}
                    className="relative aspect-[4/3.2] overflow-hidden bg-[#F2ECE1]"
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
                    <div className="absolute left-3 top-3">
                      <Badge
                        tone={isDraft ? 'neutral' : product.stock <= 0 ? 'terracotta' : 'forest'}
                        className="bg-white/92 backdrop-blur-sm"
                      >
                        {product.status}
                      </Badge>
                    </div>
                  </Link>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-semibold uppercase tracking-[0.12em] text-[#B8502C]">
                        {product.homeCategory || product.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#7A6F62]">
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        {product.views}
                      </span>
                    </div>

                    <h2 className="mt-1.5 font-display text-xl font-medium text-[#1E1A16]">
                      {product.name}
                    </h2>
                    <p className="mt-1 text-lg font-semibold text-[#1E1A16]">
                      {formatINR(product.price)}
                      <span className="ml-1 text-xs font-normal text-[#7A6F62]">
                        / {product.unitLabel || 'piece'} · MOQ {product.moq || 1}
                      </span>
                    </p>

                    {/* Inline Stock Editor */}
                    <div className="mt-3 flex items-center gap-2 rounded-xl border border-[#EFE8DC] bg-[#FAF7F2] px-3 py-2 text-xs">
                      <label htmlFor={`stock-${product.dbId}`} className="font-semibold text-[#52493F]">
                        Stock:
                      </label>
                      <input
                        id={`stock-${product.dbId}`}
                        type="number"
                        min="0"
                        step="1"
                        value={stockVal}
                        onChange={(e) =>
                          setStockDrafts((prev) => ({ ...prev, [product.dbId]: e.target.value }))
                        }
                        className="w-20 rounded-lg border border-[#D7CCB9] bg-white px-2 py-1 text-xs font-semibold text-[#1E1A16]"
                      />
                      <button
                        type="button"
                        disabled={busyId === product.dbId}
                        onClick={() => handleSaveStock(product)}
                        className="ml-auto rounded-full bg-[#1F3B34] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#162B26] disabled:opacity-50 cursor-pointer"
                      >
                        Update
                      </button>
                    </div>

                    <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
                      <Button
                        to={`/add-product?edit=${detailKey}`}
                        variant="outline"
                        size="sm"
                        leftIcon={Edit3}
                      >
                        {t('common.edit')}
                      </Button>
                      <Button
                        to={`/marketplace/product/${detailKey}`}
                        variant="secondary"
                        size="sm"
                        rightIcon={ArrowRight}
                      >
                        View
                      </Button>
                      <button
                        type="button"
                        disabled={busyId === product.dbId}
                        onClick={() => handleTogglePublish(product)}
                        className="inline-flex min-h-[34px] items-center justify-center gap-1 rounded-full border border-[#D7CCB9] bg-white px-3 text-xs font-semibold text-[#1E1A16] hover:border-[#1F3B34] hover:text-[#1F3B34] disabled:opacity-50 cursor-pointer"
                      >
                        {isDraft ? (
                          <>
                            <Eye className="h-3.5 w-3.5" /> Publish
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3.5 w-3.5" /> Unpublish
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === product.dbId}
                        onClick={() => handleDelete(product)}
                        className="inline-flex min-h-[34px] items-center justify-center gap-1 rounded-full border border-[#F0C7BC] bg-white px-3 text-xs font-semibold text-[#963E1F] hover:bg-[#FCF1EE] disabled:opacity-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* AI Studio Quick Strip */}
        <div className="grid gap-4 border-t border-[#E8E0D4] pt-8 sm:grid-cols-3">
          <Link
            to="/ai-image-studio"
            className="flex items-center gap-3 rounded-2xl border border-[#E8E0D4] bg-white p-4 transition hover:border-[#B8502C]"
          >
            <Sparkles className="h-5 w-5 text-[#B8502C]" aria-hidden="true" />
            <span className="text-sm font-semibold text-[#1E1A16]">{t('nav.aiImageStudio')}</span>
          </Link>
          <Link
            to="/auto-cataloger"
            className="flex items-center gap-3 rounded-2xl border border-[#E8E0D4] bg-white p-4 transition hover:border-[#1F3B34]"
          >
            <Languages className="h-5 w-5 text-[#1F3B34]" aria-hidden="true" />
            <span className="text-sm font-semibold text-[#1E1A16]">{t('nav.cataloger')}</span>
          </Link>
          <Link
            to="/pricing-assistant"
            className="flex items-center gap-3 rounded-2xl border border-[#E8E0D4] bg-white p-4 transition hover:border-[#7D5B26]"
          >
            <Calculator className="h-5 w-5 text-[#7D5B26]" aria-hidden="true" />
            <span className="text-sm font-semibold text-[#1E1A16]">{t('nav.pricing')}</span>
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
}
