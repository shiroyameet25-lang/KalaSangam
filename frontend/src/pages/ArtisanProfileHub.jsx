import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Archive,
  BadgeCheck,
  Edit3,
  Globe,
  Handshake,
  Instagram,
  MapPin,
  Package,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  Trash2,
  User,
} from 'lucide-react';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { ProfileHubHeader } from '../components/profile/ProfileHubHeader';
import { ProfileAvatar } from '../components/profile/ProfileAvatar';
import { EditProfileModal } from '../components/profile/EditProfileModal';
import { ContactInfoCard } from '../components/profile/ContactInfoCard';
import { AccountSettingsCard } from '../components/profile/AccountSettingsCard';
import { DealStatusBadge } from '../components/deals/DealStatusBadge';
import { ProductImage } from '../components/product/ProductImage';
import { DealDetailModal } from '../components/deals/DealDetailModal';
import { MakeOfferModal } from '../components/deals/MakeOfferModal';
import { RejectOfferModal } from '../components/deals/RejectOfferModal';
import { EmptyState } from '../components/common/EmptyState';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { useDeals } from '../context/DealsContext';
import { useCommerce } from '../context/CommerceContext';
import { ALL_ORDER_STATUSES, statusToKey } from '../services/orderService';
import { getB2BDetails } from '../data/b2bCatalog';
import { FadeUp } from '../components/common/MotionPrimitives';
import { formatINR } from '../utils/formatters';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLanguage } from '../hooks/useLanguage';

export function ArtisanProfileHub({ tab = 'profile' }) {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { user, updateUserProfile, logout } = useAuth();
  const { products: liveProducts, updateProduct, deleteProduct } = useCatalog();
  const { deals, counterOffer, acceptDeal, rejectDeal } = useDeals();
  const { orders: commerceOrders, updateOrderStatus, showToast } = useCommerce();

  const titles = {
    profile: t('profile.tabProfile'),
    products: t('profile.tabProducts'),
    sales: t('profile.tabSales'),
    deals: t('profile.tabDeals'),
    settings: t('profile.tabSettings'),
  };
  useDocumentTitle(titles[tab] || 'Artisan Profile');

  const artisanSlug = user?.artisanSlug || '';
  const biz = user?.business || {};

  // Profile modals
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [editCraftOpen, setEditCraftOpen] = useState(false);
  const [craftDraft, setCraftDraft] = useState(biz);

  // My Products state (real Supabase mutations)
  const [productSearch, setProductSearch] = useState('');
  const [productFilter, setProductFilter] = useState('all');
  const [productSort, setProductSort] = useState('newest');
  const [busyProductId, setBusyProductId] = useState(null);

  // My Sales state
  const [salesSearch, setSalesSearch] = useState('');
  const [salesFilter, setSalesFilter] = useState('all');
  const [selectedSale, setSelectedSale] = useState(null);

  // Deals modals
  const [selectedDeal, setSelectedDeal] = useState(null);
  const [counterTarget, setCounterTarget] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [acceptTarget, setAcceptTarget] = useState(null);

  // Filter datasets strictly by this artisan (sellerUserId, artisanDbId, or artisanSlug)
  const myProducts = useMemo(() => {
    const ownRows = liveProducts.filter(
      (p) =>
        (user?.id && p.sellerUserId === user.id) ||
        (user?.artisanDbId && p.artisanDbId === user.artisanDbId) ||
        (artisanSlug && p.artisanSlug === artisanSlug)
    );
    const base = ownRows.map((p) => ({
      ...p,
      b2b: getB2BDetails(p),
      listingStatus:
        p.dbStatus === 'archived'
          ? 'Archived'
          : p.dbStatus === 'draft'
            ? 'Draft'
            : 'Active',
    }));

    const q = productSearch.trim().toLowerCase();
    const filtered = base.filter((p) => {
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.homeCategory || p.category).toLowerCase().includes(q);
      const matchF =
        productFilter === 'all' ||
        (productFilter === 'active' && p.listingStatus === 'Active') ||
        (productFilter === 'draft' && p.listingStatus === 'Draft') ||
        (productFilter === 'out' && p.b2b.stock <= 0) ||
        (productFilter === 'archived' && p.listingStatus === 'Archived');
      return matchQ && matchF;
    });

    const sorted = [...filtered];
    if (productSort === 'oldest') sorted.sort((a, b) => a.dateOrder - b.dateOrder);
    else if (productSort === 'price') sorted.sort((a, b) => b.price - a.price);
    else if (productSort === 'stock') sorted.sort((a, b) => b.b2b.stock - a.b2b.stock);
    else sorted.sort((a, b) => b.dateOrder - a.dateOrder);
    return sorted;
  }, [liveProducts, user?.id, user?.artisanDbId, artisanSlug, productSearch, productFilter, productSort]);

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

  // Sales = real Supabase orders containing this artisan's products (supports live status updates)
  const mySales = useMemo(() => {
    const matchesArtisan = (item) =>
      (user?.id && item.sellerUserId === user.id) ||
      (user?.artisanDbId && item.artisanId === user.artisanDbId) ||
      (artisanSlug && item.artisanId === artisanSlug);

    const artisanOrders = commerceOrders
      .filter((o) => o.items?.some(matchesArtisan))
      .map((o) => {
        const myItems = o.items.filter(matchesArtisan);
        const first = myItems[0];
        return {
          id: o.id,
          productName: first?.productName || 'Handcrafted Product',
          productImage: first?.productImage || '',
          buyerName: o.buyerName,
          quantity: myItems.reduce((s, i) => s + (Number(i.quantity) || 0), 0),
          unitPrice: first?.unitPrice || 0,
          listedPrice: first?.listedPrice || first?.unitPrice || 0,
          total: myItems.reduce((s, i) => s + (Number(i.subtotal) || 0), 0),
          date: o.createdAt,
          status: o.status,
          isNegotiated: o.purchaseType === 'negotiated',
        };
      });

    const q = salesSearch.trim().toLowerCase();
    return artisanOrders.filter((s) => {
      const matchQ =
        !q ||
        s.productName.toLowerCase().includes(q) ||
        s.buyerName.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q);
      const matchF = salesFilter === 'all' || s.status === salesFilter;
      return matchQ && matchF;
    });
  }, [commerceOrders, user?.id, user?.artisanDbId, artisanSlug, salesSearch, salesFilter]);

  const handleToggleArchive = async (product) => {
    if (!product?.dbId) return;
    setBusyProductId(product.dbId);
    try {
      const nextStatus = product.listingStatus === 'Archived' ? 'published' : 'archived';
      await updateProduct(product.dbId, { status: nextStatus });
      showToast?.(
        nextStatus === 'archived' ? 'Product archived.' : 'Product restored & published.',
        'success'
      );
    } catch (err) {
      showToast?.(err?.message || 'Could not update product status.', 'error');
    } finally {
      setBusyProductId(null);
    }
  };

  const handleDeleteOwnProduct = async (product) => {
    if (!product?.dbId) return;
    if (!window.confirm(`Delete "${product.name}" permanently?`)) return;
    setBusyProductId(product.dbId);
    try {
      await deleteProduct(product.dbId);
      showToast?.('Product deleted.', 'info');
    } catch (err) {
      showToast?.(err?.message || 'Could not delete product.', 'error');
    } finally {
      setBusyProductId(null);
    }
  };

  const tabs = [
    { label: t('profile.tabProfile'), to: '/artisan/profile', end: true, icon: User },
    { label: t('profile.tabProducts'), to: '/artisan/profile/products', icon: Package, count: myProducts.length },
    { label: t('profile.tabSales'), to: '/artisan/profile/sales', icon: ShoppingBag },
    {
      label: t('profile.tabDeals'),
      to: '/artisan/profile/deals',
      icon: Handshake,
      count: myDeals.filter((d) => d.status === 'pending' || d.status === 'counter_offer').length,
    },
    { label: t('profile.tabSettings'), to: '/artisan/profile/settings', icon: Settings },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <DashboardLayout
      title={titles[tab] || t('profile.title')}
      subtitle={t('profile.artisanPageSub')}
    >
      <div className="space-y-8">
        <ProfileHubHeader
          title={t('profile.title')}
          subtitle={t('profile.artisanHubSub')}
          tabs={tabs}
          tone="artisan"
        />

        {/* ==================== TAB 1: PROFILE (Identity ONLY) ==================== */}
        {tab === 'profile' && (
          <FadeUp className="space-y-6">
            {/* Profile Header */}
            <section className="jaali-pattern rounded-[26px] border border-[#E7D5C4] bg-[#FAF6F0] p-6 sm:p-8">
              <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
                <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
                  <ProfileAvatar
                    initials={user?.initials || 'MD'}
                    avatarUrl={user?.avatarUrl}
                    alt={user?.name}
                    tone="artisan"
                    size="xl"
                  />
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-3xl font-medium text-[#1E1A16]">
                        {user?.name || 'Meera Patel'}
                      </h2>
                      {user?.verified && (
                        <Badge tone="forest" icon={BadgeCheck}>
                          {t('profile.verifiedDemo')}
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs font-medium text-[#7A6F62]">
                      {user?.username || '@meerahandlooms'}
                    </p>
                    <p className="text-sm font-semibold text-[#963E1F]">
                      {t('auth.roleArtisanLabel')} • {user?.craftCategory || 'Handloom Weaver'}
                    </p>
                    <p className="inline-flex items-center gap-1.5 text-sm text-[#52493F]">
                      <MapPin className="h-3.5 w-3.5 text-[#B8502C]" aria-hidden="true" />
                      {user?.location || 'Ahmedabad, Gujarat'}
                    </p>
                    <p className="max-w-xl pt-1 text-sm leading-relaxed text-[#52493F]">
                      {user?.bio || 'Traditional handloom artisan crafting pieces with care.'}
                    </p>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  leftIcon={Edit3}
                  onClick={() => setEditProfileOpen(true)}
                >
                  {t('profile.editProfile')}
                </Button>
              </div>
            </section>

            {/* Personal Info + Contact Info */}
            <div className="grid gap-6 lg:grid-cols-12">
              <section className="rounded-[24px] border border-[#E8E0D4] bg-white p-6 lg:col-span-7">
                <div className="flex items-center justify-between gap-2 border-b border-[#F2ECE1] pb-4">
                  <h3 className="font-display text-2xl font-medium text-[#1E1A16]">
                    {t('profile.personalInfo')}
                  </h3>
                  <Button type="button" variant="outline" size="sm" leftIcon={Edit3} onClick={() => setEditProfileOpen(true)}>
                    {t('common.edit')}
                  </Button>
                </div>
                <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-[#7A6F62]">{t('profile.fullName')}</dt>
                    <dd className="mt-0.5 font-semibold text-[#1E1A16]">{user?.name}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#7A6F62]">{t('profile.username')}</dt>
                    <dd className="mt-0.5 font-semibold text-[#1E1A16]">{user?.username || '@meerahandlooms'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#7A6F62]">{t('profile.languages')}</dt>
                    <dd className="mt-0.5 font-semibold text-[#1E1A16]">Gujarati, Hindi, English</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#7A6F62]">{t('profile.location')}</dt>
                    <dd className="mt-0.5 font-semibold text-[#1E1A16]">{user?.location}</dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-[#7A6F62]">{t('profile.bio')}</dt>
                    <dd className="mt-0.5 leading-relaxed text-[#52493F]">{user?.bio}</dd>
                  </div>
                </dl>
              </section>

              <div className="lg:col-span-5">
                <ContactInfoCard
                  contact={user?.contact}
                  addressLabel={t('profile.businessInfo')}
                  onSave={(nextContact) => updateUserProfile({ contact: nextContact })}
                />
              </div>
            </div>

            {/* Craft & Professional Identity (NO sales numbers here!) */}
            <section className="rounded-[24px] border border-[#E8E0D4] bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F2ECE1] pb-4">
                <div>
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#B8502C]">
                    {t('profile.craftIdentityEyebrow')}
                  </p>
                  <h3 className="mt-0.5 font-display text-2xl font-medium text-[#1E1A16]">
                    {t('profile.craftIdentity')}
                  </h3>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  leftIcon={Edit3}
                  onClick={() => {
                    setCraftDraft(biz);
                    setEditCraftOpen(true);
                  }}
                >
                  {t('profile.editCraftProfile')}
                </Button>
              </div>
              <dl className="mt-5 grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <dt className="text-xs text-[#7A6F62]">{t('profile.craftCategory')}</dt>
                  <dd className="mt-0.5 font-semibold text-[#1E1A16]">{user?.craftCategory || 'Handloom Weaver'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#7A6F62]">{t('profile.specialization')}</dt>
                  <dd className="mt-0.5 font-semibold text-[#1E1A16]">{biz.specialization || 'Handwoven Textiles'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#7A6F62]">{t('profile.experience')}</dt>
                  <dd className="mt-0.5 font-semibold text-[#1E1A16]">{biz.experience || '12 years'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#7A6F62]">{t('profile.materialsUsed')}</dt>
                  <dd className="mt-0.5 font-semibold text-[#1E1A16]">{biz.materials || 'Cotton, Silk'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#7A6F62]">{t('profile.storeName')}</dt>
                  <dd className="mt-0.5 font-semibold text-[#1E1A16]">{biz.storeName || 'Kala Handcrafts'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#7A6F62]">{t('profile.skills')}</dt>
                  <dd className="mt-0.5 font-semibold text-[#1E1A16]">Handweaving, Natural Dyeing, Tassel Finishing</dd>
                </div>
              </dl>
              <div className="mt-5 border-t border-[#F2ECE1] pt-4">
                <p className="text-xs font-medium text-[#7A6F62]">{t('profile.aboutArtisan')}</p>
                <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#52493F]">
                  {user?.craftStory ||
                    'Creating balanced traditional handloom textiles in small batches while preserving regional techniques.'}
                </p>
              </div>
            </section>

            {/* Location + Public Profile */}
            <div className="grid gap-6 md:grid-cols-2">
              <section className="rounded-[24px] border border-[#E8E0D4] bg-white p-6">
                <h3 className="font-display text-xl font-medium text-[#1E1A16]">{t('profile.location')}</h3>
                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="text-xs text-[#7A6F62]">{t('profile.cityVillage')}</dt>
                    <dd className="font-semibold text-[#1E1A16]">{user?.contact?.city || 'Ahmedabad'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#7A6F62]">{t('profile.state')}</dt>
                    <dd className="font-semibold text-[#1E1A16]">{user?.contact?.state || 'Gujarat'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#7A6F62]">{t('profile.country')}</dt>
                    <dd className="font-semibold text-[#1E1A16]">{user?.contact?.country || 'India'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#7A6F62]">{t('profile.pinCode')}</dt>
                    <dd className="font-semibold text-[#1E1A16]">380001 (Demo)</dd>
                  </div>
                </dl>
              </section>

              <section className="rounded-[24px] border border-[#E8E0D4] bg-white p-6">
                <h3 className="font-display text-xl font-medium text-[#1E1A16]">{t('profile.publicProfile')}</h3>
                <ul className="mt-4 space-y-2.5 text-sm text-[#52493F]">
                  <li className="flex items-center gap-2.5">
                    <Globe className="h-4 w-4 text-[#1F3B34]" aria-hidden="true" />
                    <Link to={`/artisan/${artisanSlug}`} className="font-semibold text-[#1F3B34] hover:underline">
                      kalasangam.example/artisan/{artisanSlug}
                    </Link>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Instagram className="h-4 w-4 text-[#B8502C]" aria-hidden="true" />
                    <span>{user?.username || '@meerahandlooms'} (demo link)</span>
                  </li>
                  <li className="text-xs text-[#7A6F62]">
                    {t('profile.publicContactPref')}: <strong className="text-[#1E1A16]">{user?.contact?.preferred || 'WhatsApp'}</strong>
                  </li>
                </ul>
              </section>
            </div>
          </FadeUp>
        )}

        {/* ==================== TAB 2: MY PRODUCTS ==================== */}
        {tab === 'products' && (
          <FadeUp className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {['all', 'active', 'draft', 'out', 'archived'].map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setProductFilter(f)}
                    className={`min-h-[36px] rounded-full border px-3.5 text-xs font-semibold capitalize transition cursor-pointer ${
                      productFilter === f
                        ? 'border-[#B8502C] bg-[#B8502C] text-white'
                        : 'border-[#E5DCCD] bg-white text-[#52493F]'
                    }`}
                  >
                    {f === 'out' ? t('common.outOfStock') : t(`common.${f}`, {}, f)}
                  </button>
                ))}
              </div>
              <Button to="/add-product" variant="primary" size="md" leftIcon={Plus}>
                {t('dashboard.addNewProduct')}
              </Button>
            </div>

            <div className="flex flex-wrap gap-3">
              <label className="relative min-w-[220px] flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A6F62]" />
                <input
                  type="search"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder={t('profile.searchProductsPlaceholder')}
                  className="min-h-[42px] w-full rounded-full border border-[#DFD5C5] bg-white pl-10 pr-4 text-sm focus:border-[#B8502C] focus:outline-none"
                />
              </label>
              <select
                value={productSort}
                onChange={(e) => setProductSort(e.target.value)}
                className="min-h-[42px] rounded-full border border-[#DFD5C5] bg-white px-4 text-xs font-semibold text-[#1E1A16]"
              >
                <option value="newest">{t('marketplace.sortPrefix')} {t('marketplace.newest')}</option>
                <option value="oldest">{t('marketplace.sortPrefix')} Oldest</option>
                <option value="price">{t('marketplace.sortPrefix')} {t('marketplace.price')}</option>
                <option value="stock">{t('marketplace.sortPrefix')} {t('marketplace.available')}</option>
              </select>
            </div>

            {myProducts.length === 0 ? (
              <EmptyState
                icon={Package}
                title={t('profile.noProductsYet')}
                description={t('profile.noProductsHint')}
                actionLabel={t('profile.addFirstProduct')}
                actionTo="/add-product"
              />
            ) : (
              <div className="space-y-3">
                {myProducts.map((p) => (
                  <article
                    key={p.id}
                    className="flex flex-col gap-4 rounded-[22px] border border-[#E8E0D4] bg-white p-4 sm:flex-row sm:items-center sm:p-5"
                  >
                    <ProductImage
                      image={p.images?.length ? p.images : p.image}
                      alt={p.name}
                      className="h-24 w-24 shrink-0 rounded-2xl bg-[#F2ECE1] object-cover"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={p.listingStatus === 'Active' ? 'forest' : 'neutral'}>
                          {p.listingStatus}
                        </Badge>
                        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#B8502C]">
                          {p.homeCategory || p.category}
                        </span>
                      </div>
                      <h3 className="font-display text-xl font-medium text-[#1E1A16]">{p.name}</h3>
                      <p className="text-sm text-[#52493F]">
                        <strong className="text-[#1E1A16]">{formatINR(p.price)}</strong> / piece · Stock:{' '}
                        <strong>{p.b2b.stock}</strong>
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button to={`/marketplace/product/${p.slug || p.id}`} variant="outline" size="sm">
                        {t('common.view')}
                      </Button>
                      <Button to={`/add-product?edit=${p.slug || p.id}`} variant="secondary" size="sm" leftIcon={Edit3}>
                        {t('common.edit')}
                      </Button>
                      <button
                        type="button"
                        disabled={busyProductId === p.dbId}
                        onClick={() => handleToggleArchive(p)}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[#E8E0D4] px-3 text-xs font-semibold text-[#7A6F62] hover:border-[#963E1F] hover:text-[#963E1F] disabled:opacity-50 cursor-pointer"
                      >
                        <Archive className="h-3.5 w-3.5" />
                        {p.listingStatus === 'Archived' ? t('common.restore') : t('common.archive')}
                      </button>
                      <button
                        type="button"
                        disabled={busyProductId === p.dbId}
                        onClick={() => handleDeleteOwnProduct(p)}
                        aria-label={`Delete ${p.name}`}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[#F0C7BC] px-3 text-xs font-semibold text-[#963E1F] hover:bg-[#FCF1EE] disabled:opacity-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </FadeUp>
        )}

        {/* ==================== TAB 3: MY SALES ==================== */}
        {tab === 'sales' && (
          <FadeUp className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {['all', ...ALL_ORDER_STATUSES].map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setSalesFilter(f)}
                    className={`min-h-[36px] rounded-full border px-3.5 text-xs font-semibold cursor-pointer ${
                      salesFilter === f
                        ? 'border-[#1F3B34] bg-[#1F3B34] text-white'
                        : 'border-[#E5DCCD] bg-white text-[#52493F]'
                    }`}
                  >
                    {f === 'all' ? t('orders.filterAll') : t(`orders.statuses.${statusToKey(f)}`)}
                  </button>
                ))}
              </div>
              <input
                type="search"
                value={salesSearch}
                onChange={(e) => setSalesSearch(e.target.value)}
                placeholder={t('profile.searchOrdersPlaceholder')}
                className="min-h-[38px] w-full rounded-full border border-[#DFD5C5] bg-white px-4 text-xs sm:w-64"
              />
            </div>

            {mySales.length === 0 ? (
              <EmptyState
                icon={ShoppingBag}
                title={t('orders.mySalesEmpty')}
                description={t('orders.mySalesEmptyDesc')}
              />
            ) : (
              <div className="space-y-4">
                {mySales.map((sale) => (
                  <article
                    key={sale.id}
                    className="flex flex-col gap-4 rounded-[22px] border border-[#E8E0D4] bg-white p-5 sm:flex-row sm:items-center"
                  >
                    <ProductImage
                      image={sale.productImage}
                      alt={sale.productName}
                      className="h-20 w-20 shrink-0 rounded-2xl bg-[#F2ECE1] object-cover"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono font-semibold text-[#1E1A16]">#{sale.id}</span>
                        <Badge tone={sale.status === 'Delivered' || sale.status === 'Confirmed' ? 'forest' : sale.status === 'Cancelled' ? 'neutral' : 'zari'}>
                          {t(`orders.statuses.${statusToKey(sale.status)}`)}
                        </Badge>
                        <Badge tone={sale.isNegotiated ? 'terracotta' : 'forest'}>
                          {sale.isNegotiated ? t('orders.negotiatedPurchase') : t('orders.directPurchase')}
                        </Badge>
                      </div>
                      <h3 className="font-display text-xl font-medium text-[#1E1A16]">{sale.productName}</h3>
                      <p className="text-xs text-[#52493F]">
                        {t('deals.buyerLabel')}: <strong>{sale.buyerName}</strong> · {sale.date}
                      </p>
                      <p className="text-xs text-[#52493F]">
                        {t('deals.quantity')}: <strong>{sale.quantity}</strong> ·{' '}
                        {sale.isNegotiated ? t('orders.agreedPrice') : t('product.priceLabel')}:{' '}
                        <strong>{formatINR(sale.unitPrice)} {t('common.perPc')}</strong> · {t('deals.totalValue')}:{' '}
                        <strong className="text-[#1F3B34]">{formatINR(sale.total)}</strong>
                      </p>
                    </div>

                    <div className="flex flex-col items-stretch gap-2 sm:w-44">
                      <select
                        aria-label={`${t('orders.updateStatus')} ${sale.id}`}
                        value={sale.status}
                        onChange={(e) => updateOrderStatus(sale.id, e.target.value)}
                        className="min-h-[38px] rounded-full border border-[#DFD5C5] bg-[#FAF7F2] px-3 text-xs font-semibold text-[#1E1A16] focus:border-[#B8502C] focus:outline-none cursor-pointer"
                      >
                        {ALL_ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {t(`orders.statuses.${statusToKey(st)}`)}
                          </option>
                        ))}
                      </select>
                      <Button to={`/buyer/orders/${sale.id}`} variant="outline" size="sm">
                        {t('orders.viewOrder')}
                      </Button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </FadeUp>
        )}

        {/* ==================== TAB 4: DEALS ==================== */}
        {tab === 'deals' && (
          <FadeUp className="space-y-4">
            {myDeals.length === 0 ? (
              <EmptyState
                icon={Handshake}
                title={t('deals.noDeals')}
                description={t('deals.noDealsHint')}
              />
            ) : (
              myDeals.map((deal) => {
                const isConfirmed = deal.status === 'deal_confirmed';
                const canRespond =
                  !isConfirmed &&
                  deal.status !== 'rejected' &&
                  deal.currentOffer?.senderRole === 'buyer';
                return (
                  <article key={deal.id} className="rounded-[22px] border border-[#E8E0D4] bg-white p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-[#7A6F62]">{deal.id}</span>
                        <DealStatusBadge status={deal.status} />
                      </div>
                      <Button type="button" variant="outline" size="sm" onClick={() => setSelectedDeal(deal)}>
                        {t('deals.viewDeal')}
                      </Button>
                    </div>
                    <h3 className="mt-2 font-display text-xl font-medium text-[#1E1A16]">
                      {deal.productName}
                    </h3>
                    <p className="text-xs text-[#52493F]">
                      {t('deals.buyerLabel')}: <strong>{deal.buyerName}</strong> · {t('deals.quantity')}:{' '}
                      <strong>{isConfirmed ? deal.agreedQuantity : deal.currentOffer.quantity}</strong> · {t('deals.listedPrice')}:{' '}
                      {formatINR(deal.listedPrice)} · {isConfirmed ? t('deals.agreedPrice') : t('deals.currentOffer')}:{' '}
                      <strong className="text-[#963E1F]">
                        {formatINR(isConfirmed ? deal.agreedPrice : deal.currentOffer.unitPrice)}
                      </strong>{' '}
                      · {t('deals.totalValue')}: <strong>{formatINR(isConfirmed ? deal.agreedTotal : deal.currentOffer.total)}</strong>
                    </p>
                    {canRespond && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button type="button" variant="primary" size="sm" className="bg-[#1F3B34] text-white" onClick={() => setAcceptTarget(deal)}>
                          {t('deals.accept')}
                        </Button>
                        <Button type="button" variant="outline" size="sm" onClick={() => setCounterTarget(deal)}>
                          {t('deals.counterOffer')}
                        </Button>
                        <Button type="button" variant="ghost" size="sm" className="text-[#963E1F]" onClick={() => setRejectTarget(deal)}>
                          {t('deals.reject')}
                        </Button>
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </FadeUp>
        )}

        {/* ==================== TAB 5: SETTINGS ==================== */}
        {tab === 'settings' && (
          <FadeUp>
            <AccountSettingsCard
              role="artisan"
              onEditProfile={() => setEditProfileOpen(true)}
              onLogout={handleLogout}
            />
          </FadeUp>
        )}
      </div>

      {/* Modals */}
      <EditProfileModal
        open={editProfileOpen}
        onClose={() => setEditProfileOpen(false)}
        user={user}
        role="artisan"
        onSave={updateUserProfile}
      />

      <Modal open={editCraftOpen} onClose={() => setEditCraftOpen(false)} title="Edit Craft Profile">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateUserProfile({ business: craftDraft });
            setEditCraftOpen(false);
          }}
          className="space-y-3"
        >
          {[
            ['storeName', 'Store / Business Name'],
            ['specialization', 'Specialization'],
            ['experience', 'Years of Experience'],
            ['materials', 'Materials Used'],
          ].map(([key, label]) => (
            <label key={key} className="block">
              <span className="mb-1 block text-xs font-semibold">{label}</span>
              <input
                type="text"
                value={craftDraft[key] || ''}
                onChange={(e) => setCraftDraft({ ...craftDraft, [key]: e.target.value })}
                className="min-h-[42px] w-full rounded-xl border border-[#D7CCB9] bg-white px-3 text-sm"
              />
            </label>
          ))}
          <div className="flex gap-2 pt-2">
            <Button type="submit" variant="primary" size="md" className="flex-1">Save</Button>
            <Button type="button" variant="outline" size="md" onClick={() => setEditCraftOpen(false)}>Cancel</Button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(selectedSale)} onClose={() => setSelectedSale(null)} title={`Sale Order #${selectedSale?.id || ''}`}>
        {selectedSale && (
          <div className="space-y-2 text-sm text-[#52493F]">
            <p><strong className="text-[#1E1A16]">Product:</strong> {selectedSale.productName}</p>
            <p><strong className="text-[#1E1A16]">Buyer:</strong> {selectedSale.buyerName}</p>
            <p><strong className="text-[#1E1A16]">Quantity:</strong> {selectedSale.quantity} pieces</p>
            <p><strong className="text-[#1E1A16]">Listed Price:</strong> {formatINR(selectedSale.listedPrice)} / piece</p>
            <p><strong className="text-[#1E1A16]">Agreed Price:</strong> {formatINR(selectedSale.unitPrice)} / piece</p>
            <p className="pt-1 text-base font-semibold text-[#1F3B34]">Total: {formatINR(selectedSale.total)}</p>
          </div>
        )}
      </Modal>

      <DealDetailModal
        deal={selectedDeal}
        viewerRole="artisan"
        onClose={() => setSelectedDeal(null)}
        onAccept={(d) => { setSelectedDeal(null); setAcceptTarget(d); }}
        onCounter={(d) => { setSelectedDeal(null); setCounterTarget(d); }}
        onReject={(d) => { setSelectedDeal(null); setRejectTarget(d); }}
      />

      <MakeOfferModal
        open={Boolean(counterTarget)}
        onClose={() => setCounterTarget(null)}
        mode="counter"
        productName={counterTarget?.productName || ''}
        listedPrice={counterTarget?.listedPrice || 850}
        moq={10}
        stock={500}
        initialQuantity={counterTarget?.currentOffer?.quantity || 100}
        initialPrice={Math.round(((counterTarget?.listedPrice || 850) * 0.92) / 10) * 10}
        onSubmit={(payload) => {
          if (!counterTarget) return;
          counterOffer(counterTarget.id, {
            senderRole: 'artisan',
            senderName: user?.name || counterTarget.artisanName,
            ...payload,
          });
        }}
      />

      <RejectOfferModal
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        onConfirm={(reason) => {
          if (!rejectTarget) return;
          rejectDeal(rejectTarget.id, {
            actorRole: 'artisan',
            actorName: user?.name || rejectTarget.artisanName,
            reason,
          });
        }}
      />

      <Modal open={Boolean(acceptTarget)} onClose={() => setAcceptTarget(null)} title="Accept Deal?">
        {acceptTarget && (
          <div className="space-y-4 text-sm">
            <div className="rounded-2xl bg-[#F2F7F4] p-4">
              <p><strong>{acceptTarget.currentOffer.quantity} pcs</strong> × {formatINR(acceptTarget.currentOffer.unitPrice)}</p>
              <p className="font-display text-xl font-medium text-[#1F3B34]">Total: {formatINR(acceptTarget.currentOffer.total)}</p>
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" size="md" onClick={() => setAcceptTarget(null)} className="flex-1">Cancel</Button>
              <Button
                type="button"
                variant="primary"
                size="md"
                className="flex-1 bg-[#1F3B34] text-white"
                onClick={() => {
                  acceptDeal(acceptTarget.id, { actorRole: 'artisan', actorName: user?.name || acceptTarget.artisanName });
                  setAcceptTarget(null);
                }}
              >
                Accept Deal
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
