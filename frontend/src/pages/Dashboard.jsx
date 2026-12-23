import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calculator,
  Handshake,
  Languages,
  Package,
  PlusCircle,
  ShoppingBag,
  Sparkles,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { useCommerce } from '../context/CommerceContext';
import { useDeals } from '../context/DealsContext';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { WelcomeHeroCard } from '../components/dashboard/WelcomeHeroCard';
import { StatOverviewCard } from '../components/dashboard/StatOverviewCard';
import { AIAssistantCard } from '../components/dashboard/AIAssistantCard';
import { RecentProductCard } from '../components/dashboard/RecentProductCard';
import { CatalogCompletionCard } from '../components/dashboard/CatalogCompletionCard';
import { Button } from '../components/ui/Button';
import { AI_ASSISTANT_TOOLS } from '../data/dummyData';
import {
  FadeUp,
  StaggerGroup,
  StaggerItem,
} from '../components/common/MotionPrimitives';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLanguage } from '../hooks/useLanguage';
import { formatINR } from '../utils/formatters';

const QUICK_ACTIONS = [
  { label: 'Add Product', to: '/add-product', icon: PlusCircle },
  { label: 'AI Image Studio', to: '/ai-image-studio', icon: Sparkles },
  { label: 'AI Auto-Cataloger', to: '/auto-cataloger', icon: Languages },
  { label: 'AI Pricing Assistant', to: '/pricing-assistant', icon: Calculator },
  { label: 'Manage Products', to: '/my-products', icon: Package },
  { label: 'Orders', to: '/artisan/profile/sales', icon: ShoppingBag },
  { label: 'Deals', to: '/buyer-offers', icon: Handshake },
  { label: 'Profile', to: '/artisan/profile', icon: User },
];

export function Dashboard() {
  useDocumentTitle('Artisan Dashboard');
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const { user } = useAuth();
  const { products, loading: catalogLoading } = useCatalog();
  const { orders } = useCommerce();
  const { deals } = useDeals();

  const artisanSlug = user?.artisanSlug || '';

  const ownProducts = useMemo(
    () =>
      products.filter(
        (item) =>
          (user?.id && item.sellerUserId === user.id) ||
          (artisanSlug && item.artisanSlug === artisanSlug)
      ),
    [products, user?.id, artisanSlug]
  );

  const mySales = useMemo(
    () =>
      orders.filter((order) =>
        (order.items || []).some(
          (item) =>
            (user?.id && item.sellerUserId === user.id) ||
            (user?.artisanDbId && item.artisanId === user.artisanDbId)
        )
      ),
    [orders, user?.id, user?.artisanDbId]
  );

  const myDeals = useMemo(
    () =>
      deals.filter(
        (d) =>
          (user?.id && d.sellerUserId === user.id) ||
          (user?.artisanDbId && d.artisanDbId === user.artisanDbId) ||
          (artisanSlug && d.artisanSlug === artisanSlug)
      ),
    [deals, user?.id, user?.artisanDbId, artisanSlug]
  );

  const stats = useMemo(() => {
    const totalProducts = ownProducts.length;
    const activeListings = ownProducts.filter(
      (p) => p.dbStatus === 'published' || p.dbStatus === 'low_stock'
    ).length;
    const availableStock = ownProducts.reduce((sum, p) => sum + (Number(p.stock) || 0), 0);
    const totalOrders = mySales.length;
    const pendingOrders = mySales.filter(
      (o) => o.status !== 'Delivered' && o.status !== 'Cancelled'
    ).length;
    const completedSales = mySales.filter((o) => o.status === 'Delivered').length;
    const salesTotal = mySales
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + (Number(o.total) || 0), 0);
    const pendingDealsCount = myDeals.filter(
      (d) =>
        d.status === 'pending' ||
        (d.status === 'counter_offer' && d.currentOffer?.senderRole === 'buyer')
    ).length;
    const acceptedDealsCount = myDeals.filter(
      (d) => d.status === 'accepted' || d.status === 'deal_confirmed'
    ).length;

    return {
      salesTotal,
      pendingDealsCount,
      acceptedDealsCount,
      cards: [
        {
          id: 'total-products',
          label: 'Total Products',
          value: totalProducts,
          subtext: `${activeListings} active listing${activeListings === 1 ? '' : 's'}`,
          icon: 'Package',
          tone: 'terracotta',
        },
        {
          id: 'available-stock',
          label: 'Available Stock',
          value: availableStock,
          subtext: 'Units across your catalog',
          icon: 'Boxes',
          tone: 'forest',
        },
        {
          id: 'orders',
          label: 'Orders',
          value: totalOrders,
          subtext: `${pendingOrders} pending · ${completedSales} delivered`,
          icon: 'ShoppingBag',
          tone: 'zari',
        },
        {
          id: 'sales-summary',
          label: 'Sales Summary',
          value: salesTotal,
          currency: true,
          subtext: `${completedSales} completed order${completedSales === 1 ? '' : 's'}`,
          icon: 'IndianRupee',
          tone: 'forest',
        },
      ],
    };
  }, [ownProducts, mySales, myDeals]);

  const readiness = useMemo(() => {
    const checklist = [
      {
        id: 'profile',
        label: 'Complete business profile',
        done: Boolean(user?.name && (user?.location || user?.bio)),
        to: '/artisan/profile',
        cta: 'Complete Profile',
      },
      {
        id: 'first-product',
        label: 'Create your first product',
        done: ownProducts.length > 0,
        to: '/add-product',
        cta: 'Add Product',
      },
      {
        id: 'photo',
        label: 'Add a product photo',
        done: ownProducts.some((p) => Boolean(p.image)),
        to: '/ai-image-studio',
        cta: 'Open AI Image Studio',
      },
      {
        id: 'published',
        label: 'Publish a listing live',
        done: ownProducts.some(
          (p) => p.dbStatus === 'published' || p.status === 'Published'
        ),
        to: '/my-products',
        cta: 'Manage Products',
      },
    ];
    const doneCount = checklist.filter((i) => i.done).length;
    const percentage = Math.round((doneCount / checklist.length) * 100);
    const firstPending = checklist.find((i) => !i.done);
    return {
      checklist,
      percentage,
      nextAction: firstPending
        ? { label: firstPending.cta, to: firstPending.to }
        : { label: 'Add Another Product', to: '/add-product' },
    };
  }, [user?.name, user?.location, user?.bio, ownProducts]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = ownProducts.slice(0, 6);
    if (!query) return list;
    return ownProducts.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        String(item.status || '').toLowerCase().includes(query)
    );
  }, [searchQuery, ownProducts]);

  return (
    <DashboardLayout
      title={t('dashboard.welcome')}
      subtitle={t('dashboard.subtitle')}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <div className="space-y-8 lg:space-y-10">
        {/* 1. Welcome Hero Card */}
        <WelcomeHeroCard readinessPct={readiness.percentage} />

        {/* Quick Actions Strip */}
        <section aria-label="Quick actions" className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.to}
                to={action.to}
                className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-[#E8E0D4] bg-white px-2.5 py-3 text-center text-xs font-semibold text-[#1E1A16] transition hover:-translate-y-0.5 hover:border-[#B8502C] hover:text-[#963E1F]"
              >
                <Icon className="h-4 w-4 text-[#B8502C]" aria-hidden="true" />
                <span className="leading-tight">{action.label}</span>
              </Link>
            );
          })}
        </section>

        {/* Live B2B Buyer Offers Summary */}
        <section className="flex flex-col items-start justify-between gap-4 rounded-[24px] border border-[#E7D0C2] bg-[#FCF6F2] p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#B8502C] text-white">
              <Handshake className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-xl font-medium text-[#1E1A16]">
                {t('dashboard.buyerOffersTitle')}
              </h2>
              <p className="mt-0.5 text-sm text-[#52493F]">
                {stats.pendingDealsCount > 0
                  ? t('dashboard.pendingOffersCount', { count: stats.pendingDealsCount })
                  : t('dashboard.allUpToDate')}
                {' · '}
                <span className="font-semibold text-[#1F3B34]">
                  {stats.acceptedDealsCount} accepted deal{stats.acceptedDealsCount === 1 ? '' : 's'}
                </span>
              </p>
            </div>
          </div>
          <Button to="/buyer-offers" variant="primary" size="md" rightIcon={ArrowRight} className="shrink-0">
            {t('dashboard.openBuyerOffers')}
          </Button>
        </section>

        {/* 2. Business Overview Metrics */}
        <section aria-labelledby="overview-heading">
          <div className="mb-4 flex items-center justify-between">
            <h2
              id="overview-heading"
              className="font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16]"
            >
              {t('dashboard.businessOverview')}
            </h2>
            <span className="text-xs font-medium text-[#7A6F62]">Live store totals</span>
          </div>

          <StaggerGroup
            stagger={0.07}
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 sm:gap-5"
          >
            {stats.cards.map((stat) => (
              <StaggerItem key={stat.id} className="h-full">
                <StatOverviewCard stat={stat} />
              </StaggerItem>
            ))}
          </StaggerGroup>
        </section>

        {/* 3. Your AI Business Assistant */}
        <section aria-labelledby="ai-assistant-heading">
          <FadeUp className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B8502C]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {t('dashboard.guidedToolsEyebrow')}
              </p>
              <h2
                id="ai-assistant-heading"
                className="mt-1 font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16] sm:text-[28px]"
              >
                {t('dashboard.aiAssistantTitle')}
              </h2>
            </div>
            <p className="max-w-sm text-xs leading-relaxed text-[#7A6F62] sm:text-right sm:text-[13px]">
              {t('dashboard.aiAssistantSub')}
            </p>
          </FadeUp>

          <StaggerGroup stagger={0.08} className="grid gap-5 md:grid-cols-3">
            {AI_ASSISTANT_TOOLS.map((tool) => (
              <StaggerItem key={tool.id} className="h-full">
                <AIAssistantCard tool={tool} />
              </StaggerItem>
            ))}
          </StaggerGroup>
        </section>

        {/* 4. Recent Products + Product Catalog Completion */}
        <div className="grid gap-6 xl:grid-cols-12 xl:gap-7">
          <section
            aria-labelledby="recent-products-heading"
            className="min-w-0 xl:col-span-8"
          >
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2
                  id="recent-products-heading"
                  className="font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16]"
                >
                  {t('dashboard.recentProductsTitle')}
                </h2>
                <p className="mt-0.5 text-xs text-[#7A6F62] sm:text-[13px]">
                  {ownProducts.length > 0
                    ? `${ownProducts.length} listing${ownProducts.length === 1 ? '' : 's'} connected to your artisan store`
                    : 'Create your first listing to start selling to B2C & B2B buyers'}
                </p>
              </div>
              <Button to="/my-products" variant="outline" size="sm" rightIcon={ArrowRight}>
                Manage Products
              </Button>
            </div>

            {catalogLoading ? (
              <div className="grid gap-5 sm:grid-cols-2">
                {[0, 1].map((i) => (
                  <div
                    key={i}
                    className="h-72 animate-pulse rounded-[22px] border border-[#E8E0D4] bg-[#F2ECE1]/70"
                  />
                ))}
              </div>
            ) : filteredProducts.length > 0 ? (
              <StaggerGroup stagger={0.07} className="grid gap-5 sm:grid-cols-2">
                {filteredProducts.map((product) => (
                  <StaggerItem key={product.dbId || product.id} className="h-full">
                    <RecentProductCard product={product} />
                  </StaggerItem>
                ))}
              </StaggerGroup>
            ) : ownProducts.length === 0 ? (
              <div className="rounded-[24px] border border-dashed border-[#D7CCB9] bg-white/85 px-6 py-12 text-center">
                <p className="font-display text-2xl font-medium text-[#1E1A16]">
                  No products listed yet
                </p>
                <p className="mx-auto mt-1.5 max-w-md text-sm text-[#7A6F62]">
                  Add a handmade craft using the form, AI Auto-Cataloger, or AI Image Studio to publish it live to the KalaSangam marketplace.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <Button to="/add-product" variant="primary" size="md" leftIcon={PlusCircle}>
                    Add First Product
                  </Button>
                  <Button to="/auto-cataloger" variant="outline" size="md" leftIcon={Languages}>
                    Try Auto-Cataloger
                  </Button>
                </div>
              </div>
            ) : (
              <div className="rounded-[24px] border border-dashed border-[#D7CCB9] bg-white/80 px-6 py-12 text-center">
                <p className="font-display text-xl font-medium text-[#1E1A16]">
                  {t('dashboard.noMatchingProducts')}
                </p>
                <p className="mt-1.5 text-sm text-[#7A6F62]">
                  {t('dashboard.clearSearchHint', { query: searchQuery })}
                </p>
                <div className="mt-5">
                  <Button variant="outline" size="sm" onClick={() => setSearchQuery('')}>
                    {t('dashboard.clearSearch')}
                  </Button>
                </div>
              </div>
            )}
          </section>

          <aside className="xl:col-span-4 xl:pt-[62px]">
            <FadeUp delay={0.08} className="h-full">
              <CatalogCompletionCard
                checklist={readiness.checklist}
                percentage={readiness.percentage}
                nextAction={readiness.nextAction}
              />
            </FadeUp>
          </aside>
        </div>

        {/* Recent Sales Summary */}
        <section className="rounded-[24px] border border-[#E8E0D4] bg-white p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-medium text-[#1E1A16]">
                Recent Orders
              </h2>
              <p className="text-xs text-[#7A6F62]">
                Total non-cancelled sales: {formatINR(stats.salesTotal)}
              </p>
            </div>
            <Button to="/artisan/profile/sales" variant="outline" size="sm" rightIcon={ArrowRight}>
              View All Orders
            </Button>
          </div>
          {mySales.length === 0 ? (
            <p className="rounded-2xl bg-[#FAF7F2] px-4 py-6 text-center text-sm text-[#7A6F62]">
              No buyer orders yet. Once buyers place direct, bulk, or negotiated orders on your products, they appear here automatically.
            </p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {mySales.slice(0, 4).map((sale) => (
                <Link
                  key={sale.id}
                  to={`/orders/${sale.dbId || sale.id}`}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[#EFE8DC] bg-[#FAF7F2]/60 p-4 transition hover:border-[#D7CCB9] hover:bg-white"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#1E1A16]">
                      {sale.orderId} · {sale.buyerName}
                    </p>
                    <p className="mt-0.5 text-xs text-[#7A6F62]">
                      {sale.quantity} unit{sale.quantity === 1 ? '' : 's'} · {sale.status}
                    </p>
                  </div>
                  <span className="shrink-0 font-semibold text-[#1E1A16]">
                    {formatINR(sale.total)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <p className="border-t border-[#E8E0D4] pt-5 text-center text-xs text-[#7A6F62]">
          Live store metrics powered by your KalaBackend Supabase database.
        </p>
      </div>
    </DashboardLayout>
  );
}
