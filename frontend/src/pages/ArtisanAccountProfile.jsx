import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Briefcase,
  Edit3,
  IndianRupee,
  MapPin,
  Package,
  Settings,
  ShoppingBag,
  Store,
  Users,
} from 'lucide-react';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { ProfileAvatar } from '../components/profile/ProfileAvatar';
import { EditProfileModal } from '../components/profile/EditProfileModal';
import { ContactInfoCard } from '../components/profile/ContactInfoCard';
import { AccountSettingsCard } from '../components/profile/AccountSettingsCard';
import { ProductCard } from '../components/marketplace/ProductCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { useCommerce } from '../context/CommerceContext';
import { MEDIA } from '../data/dummyData';
import { formatINR } from '../utils/formatters';
import { FadeUp } from '../components/common/MotionPrimitives';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

/**
 * Full Artisan Account Profile (/profile/artisan) — combines personal identity,
 * contact details, business/store details, stats, products, craft story, and settings.
 */
export function ArtisanAccountProfile() {
  useDocumentTitle('Artisan Profile');
  const navigate = useNavigate();
  const { user, savedIds, toggleSaved, updateUserProfile, logout } = useAuth();
  const { products } = useCatalog();
  const { orders } = useCommerce();

  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [editBizOpen, setEditBizOpen] = useState(false);
  const [editStoryOpen, setEditStoryOpen] = useState(false);

  const biz = user?.business || {};
  const [bizDraft, setBizDraft] = useState(biz);
  const [storyDraft, setStoryDraft] = useState(user?.craftStory || '');

  const artisanSlug = user?.artisanSlug || '';
  const myProducts = products.filter(
    (p) =>
      (user?.id && p.sellerUserId === user.id) ||
      (artisanSlug && p.artisanSlug === artisanSlug)
  );
  const mySales = orders.filter((order) =>
    (order.items || []).some(
      (item) =>
        (user?.id && item.sellerUserId === user.id) ||
        (user?.artisanDbId && item.artisanId === user.artisanDbId)
    )
  );
  const totalSalesAmount = mySales
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + (Number(o.total) || 0), 0);
  const uniqueBuyers = new Set(mySales.map((o) => o.buyerId).filter(Boolean)).size;

  const stats = [
    { label: 'Products', value: String(myProducts.length), icon: Package, tone: 'bg-[#FCF4F0] text-[#963E1F]' },
    { label: 'Orders', value: String(mySales.length), icon: ShoppingBag, tone: 'bg-[#F2F7F4] text-[#1F3B34]' },
    { label: 'Total Sales', value: formatINR(totalSalesAmount), icon: IndianRupee, tone: 'bg-[#F4EBD9] text-[#7D5B26]' },
    { label: 'Buyers', value: String(uniqueBuyers), icon: Users, tone: 'bg-[#F2ECE1] text-[#52493F]' },
    { label: 'Experience', value: biz.experience || '—', icon: Award, tone: 'bg-[#FCF4F0] text-[#B8502C]' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <DashboardLayout
      title="Artisan Profile"
      subtitle="Manage your personal identity, business details, contact info, and craft story."
    >
      <div className="space-y-8 lg:space-y-10">
        {/* A. Artisan Header */}
        <FadeUp className="jaali-pattern relative overflow-hidden rounded-[26px] border border-[#E7D5C4] bg-[#FAF6F0] p-6 sm:p-9">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
              <ProfileAvatar
                initials={user?.initials || 'MD'}
                avatarUrl={user?.avatarUrl}
                alt={user?.name}
                tone="artisan"
                size="xl"
              />

              <div className="min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-3xl font-medium tracking-[-0.025em] text-[#1E1A16] sm:text-[36px]">
                    {user?.name || 'Meera Devi Bunkar'}
                  </h1>
                  {user?.verified && (
                    <Badge tone="forest" icon={BadgeCheck}>
                      Verified Artisan
                    </Badge>
                  )}
                </div>

                <p className="text-sm font-medium text-[#963E1F]">
                  Artisan • {user?.craftCategory || 'Handloom Weaver'}
                  {user?.username && (
                    <span className="ml-2 font-normal text-[#7A6F62]">{user.username}</span>
                  )}
                </p>

                <p className="inline-flex items-center gap-1.5 text-sm text-[#52493F]">
                  <MapPin className="h-3.5 w-3.5 text-[#B8502C]" aria-hidden="true" />
                  <span>{user?.location || 'Ahmedabad, Gujarat'}</span>
                </p>

                <p className="max-w-xl text-sm leading-relaxed text-[#52493F]">
                  “{user?.bio || 'Traditional handloom artisan crafting pieces with care.'}”
                </p>
              </div>
            </div>

            <div className="flex w-full flex-wrap gap-2.5 sm:w-auto lg:flex-col lg:items-stretch">
              <Button
                type="button"
                variant="primary"
                size="md"
                leftIcon={Edit3}
                onClick={() => setEditProfileOpen(true)}
              >
                Edit Profile
              </Button>
              <div className="flex gap-2">
                <Button to={`/artisan/${artisanSlug}`} variant="outline" size="sm" leftIcon={Store} className="flex-1">
                  View Store
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  leftIcon={Settings}
                  onClick={() => document.getElementById('settings')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  Settings
                </Button>
              </div>
            </div>
          </div>
        </FadeUp>

        {/* B. Demo Stats */}
        <FadeUp delay={0.04} className="space-y-2">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="flex items-center gap-3 rounded-[20px] border border-[#E8E0D4] bg-white p-4"
                >
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${stat.tone}`}>
                    <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-2xl font-medium leading-none text-[#1E1A16]">
                      {stat.value}
                    </p>
                    <p className="mt-1 truncate text-xs font-medium text-[#7A6F62]">
                      {stat.label}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-[11px] text-[#7A6F62]">
            Live business metrics synced from your KalaBackend account.
          </p>
        </FadeUp>

        {/* C & D. Contact Information + Business Information */}
        <div className="grid gap-6 lg:grid-cols-12">
          <FadeUp className="lg:col-span-5">
            <ContactInfoCard
              contact={user?.contact}
              addressLabel="Business Address"
              onSave={(nextContact) => updateUserProfile({ contact: nextContact })}
            />
          </FadeUp>

          <FadeUp delay={0.06} className="lg:col-span-7">
            <section className="flex h-full flex-col rounded-[24px] border border-[#E8E0D4] bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#F2ECE1] pb-4">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#1F3B34]">
                    <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                    Store Profile
                  </p>
                  <h2 className="mt-0.5 font-display text-2xl font-medium text-[#1E1A16]">
                    Business Information
                  </h2>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  leftIcon={Edit3}
                  onClick={() => {
                    setBizDraft(biz);
                    setEditBizOpen(true);
                  }}
                >
                  Edit Business Info
                </Button>
              </div>

              <dl className="mt-5 grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
                {[
                  ['Store Name', biz.storeName || 'Kala Handcrafts'],
                  ['Specialization', biz.specialization || 'Handwoven Textiles'],
                  ['Experience', biz.experience || '12 years'],
                  ['Materials Used', biz.materials || 'Cotton, Silk'],
                  ['Production Capacity', biz.capacity || '40 pieces / month'],
                  ['Minimum Order Qty', biz.moq || '5 pieces'],
                  ['Custom Orders', biz.customOrders || 'Available'],
                  ['Bulk / B2B Orders', biz.bulkOrders || 'Available'],
                  ['Shipping', biz.shipping || 'Pan India'],
                ].map(([label, val]) => (
                  <div key={label} className="border-b border-[#F5F0E7] pb-2.5">
                    <dt className="text-[11px] font-medium text-[#7A6F62]">{label}</dt>
                    <dd className="mt-0.5 font-semibold text-[#1E1A16]">{val}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </FadeUp>
        </div>

        {/* E. My Products Showcase */}
        <FadeUp className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B8502C]">
                Storefront Listings
              </p>
              <h2 className="mt-1 font-display text-2xl font-medium text-[#1E1A16] sm:text-[28px]">
                My Products
              </h2>
            </div>
            <div className="flex gap-2">
              <Button to="/my-products" variant="outline" size="sm" rightIcon={ArrowRight}>
                View All Products
              </Button>
              <Button to="/add-product" variant="primary" size="sm">
                Add Product
              </Button>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {myProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isFavorite={savedIds.includes(product.id)}
                onToggleFavorite={toggleSaved}
              />
            ))}
          </div>
        </FadeUp>

        {/* F. My Craft Story */}
        <FadeUp>
          <section className="grid items-center gap-6 overflow-hidden rounded-[26px] border border-[#E6DDD0] bg-[#FBF8F3] lg:grid-cols-12">
            <div className="aspect-[4/3] overflow-hidden bg-[#EFE8DC] lg:col-span-5 lg:aspect-auto lg:h-full">
              <img
                src={MEDIA.artisanHands}
                alt="Artisan hands crafting traditional products"
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="space-y-4 p-6 sm:p-8 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B8502C]">
                    Human Story
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-medium text-[#1E1A16] sm:text-3xl">
                    My Craft Story
                  </h2>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  leftIcon={Edit3}
                  onClick={() => {
                    setStoryDraft(user?.craftStory || '');
                    setEditStoryOpen(true);
                  }}
                >
                  Edit Story
                </Button>
              </div>
              <p className="text-[15px] leading-[1.8] text-[#52493F]">
                {user?.craftStory ||
                  'Every handmade piece reflects patient craft knowledge, honest materials, and pride in regional tradition.'}
              </p>
              <Link
                to={`/artisan/${artisanSlug}`}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#963E1F] hover:underline"
              >
                <span>Open public artisan storefront</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </section>
        </FadeUp>

        {/* G. Account Settings & Logout */}
        <AccountSettingsCard
          role="artisan"
          onEditProfile={() => setEditProfileOpen(true)}
          onLogout={handleLogout}
        />
      </div>

      {/* Edit Profile Modal */}
      <EditProfileModal
        open={editProfileOpen}
        onClose={() => setEditProfileOpen(false)}
        user={user}
        role="artisan"
        onSave={(updates) => updateUserProfile(updates)}
      />

      {/* Edit Business Info Modal */}
      <Modal
        open={editBizOpen}
        onClose={() => setEditBizOpen(false)}
        title="Edit Business Information"
        description="Update demo store details persisted locally."
        className="max-h-[92vh] overflow-y-auto"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateUserProfile({ business: bizDraft });
            setEditBizOpen(false);
          }}
          className="space-y-3"
        >
          {[
            ['storeName', 'Store Name'],
            ['specialization', 'Specialization'],
            ['experience', 'Years of Experience'],
            ['materials', 'Materials Used'],
            ['capacity', 'Production Capacity'],
            ['moq', 'Minimum Order Quantity'],
            ['shipping', 'Shipping Availability'],
          ].map(([key, label]) => (
            <label key={key} className="block">
              <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">{label}</span>
              <input
                type="text"
                value={bizDraft[key] || ''}
                onChange={(e) => setBizDraft({ ...bizDraft, [key]: e.target.value })}
                className="min-h-[42px] w-full rounded-xl border border-[#D7CCB9] bg-white px-3 text-sm focus:border-[#B8502C] focus:outline-none"
              />
            </label>
          ))}
          <div className="flex gap-2.5 pt-2">
            <Button type="submit" variant="primary" size="md" className="flex-1">
              Save Business Info
            </Button>
            <Button type="button" variant="outline" size="md" onClick={() => setEditBizOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Craft Story Modal */}
      <Modal
        open={editStoryOpen}
        onClose={() => setEditStoryOpen(false)}
        title="Edit My Craft Story"
        description="Share your tradition, materials, and inspiration."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateUserProfile({ craftStory: storyDraft });
            setEditStoryOpen(false);
          }}
          className="space-y-4"
        >
          <textarea
            rows={5}
            value={storyDraft}
            onChange={(e) => setStoryDraft(e.target.value)}
            className="w-full rounded-2xl border border-[#D7CCB9] bg-white p-3.5 text-sm leading-relaxed focus:border-[#B8502C] focus:outline-none"
          />
          <div className="flex gap-2.5">
            <Button type="submit" variant="primary" size="md" className="flex-1">
              Save Story
            </Button>
            <Button type="button" variant="outline" size="md" onClick={() => setEditStoryOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
