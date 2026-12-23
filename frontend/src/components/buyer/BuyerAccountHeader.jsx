import { Link, NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BadgeCheck,
  Edit3,
  Handshake,
  Heart,
  MapPin,
  Package,
  Settings,
  ShoppingCart,
  User,
} from 'lucide-react';
import { ProfileAvatar } from '../profile/ProfileAvatar';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { useLanguage } from '../../hooks/useLanguage';
import { cn } from '../../utils/cn';

/**
 * Compute calm, non-gamified profile completion percentage from real buyer data.
 */
export function computeBuyerCompletion(user, craftInterests = []) {
  const isBusiness = (user?.buyerType || 'individual') === 'business';
  const checks = [
    { key: 'fullName', done: Boolean(user?.name?.trim()), labelKey: 'buyerProfile.fullName' },
    { key: 'email', done: Boolean((user?.email || user?.contact?.email)?.trim()), labelKey: 'buyerProfile.email' },
    { key: 'phone', done: Boolean(user?.contact?.phone?.trim()), labelKey: 'buyerProfile.phone' },
    { key: 'location', done: Boolean(user?.location?.trim()), labelKey: 'buyerProfile.location' },
    { key: 'bio', done: Boolean(user?.bio?.trim()), labelKey: 'buyerProfile.shortBio' },
    { key: 'categories', done: craftInterests.length > 0, labelKey: 'buyerProfile.preferredCategories' },
  ];
  if (isBusiness) {
    checks.push(
      { key: 'businessName', done: Boolean(user?.business?.businessName?.trim()), labelKey: 'buyerProfile.businessName' },
      { key: 'businessCategory', done: Boolean(user?.business?.businessCategory?.trim()), labelKey: 'buyerProfile.businessCategory' }
    );
  }
  const doneCount = checks.filter((c) => c.done).length;
  const percent = Math.round((doneCount / checks.length) * 100);
  const firstMissing = checks.find((c) => !c.done) || null;
  return { percent, firstMissing };
}

/**
 * Compact, commerce-grade B2B Buyer Account Center header:
 * 1. Compact Profile Identity Header
 * 2. Subtle Profile Completion indicator (if < 100%)
 * 3. Clickable Account Summary Shortcuts (Purchases, Active Deals, Saved, Cart)
 * 4. Secondary Horizontal Tab Navigation (Profile | My Purchases | My Deals | Saved | Cart | Settings)
 */
export function BuyerAccountHeader({
  user,
  craftInterests,
  counts,
  onEditProfile,
}) {
  const { t } = useLanguage();
  const isBusiness = user?.buyerType === 'business';
  const businessTypeLabel = isBusiness
    ? [t('buyerProfile.businessBuyer'), user?.business?.businessCategory].filter(Boolean).join(' · ')
    : t('buyerProfile.individualBuyer');

  const { percent, firstMissing } = computeBuyerCompletion(user, craftInterests);

  const summaryShortcuts = [
    {
      label: t('buyerProfile.summaryOrders'),
      value: counts.purchases,
      to: '/buyer/profile/orders',
      icon: Package,
    },
    {
      label: t('buyerProfile.summaryActiveDeals'),
      value: counts.activeDeals,
      to: '/buyer/profile/deals',
      icon: Handshake,
    },
    {
      label: t('buyerProfile.summarySaved'),
      value: counts.saved,
      to: '/buyer/profile/saved',
      icon: Heart,
    },
    {
      label: t('buyerProfile.summaryCart'),
      value: counts.cart,
      to: '/buyer/cart',
      icon: ShoppingCart,
    },
  ];

  const tabs = [
    { label: t('buyerProfile.profileTab'), to: '/buyer/profile', end: true, icon: User },
    { label: t('buyerProfile.ordersTab'), to: '/buyer/profile/orders', icon: Package },
    { label: t('buyerProfile.myDeals'), to: '/buyer/profile/deals', icon: Handshake },
    { label: t('buyerProfile.savedTab'), to: '/buyer/profile/saved', icon: Heart },
    { label: t('buyerProfile.cart'), to: '/buyer/cart', icon: ShoppingCart, external: true },
    { label: t('buyerProfile.settings'), to: '/buyer/profile/settings', icon: Settings },
  ];

  return (
    <div className="space-y-5">
      {/* 1. Compact Profile Header Card */}
      <section className="rounded-[24px] border border-[#DFD8CA] bg-white p-5 shadow-[0_2px_12px_-4px_rgba(30,26,22,0.06)] sm:p-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <ProfileAvatar
              initials={user?.initials || 'AM'}
              avatarUrl={user?.avatarUrl}
              alt={user?.name}
              tone="buyer"
              size="lg"
            />
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16] sm:text-[28px]">
                  {user?.name || 'Demo Buyer'}
                </h1>
                {user?.verified && (
                  <Badge tone="forest" icon={BadgeCheck}>
                    {t('buyerProfile.verifiedBuyerDemo')}
                  </Badge>
                )}
              </div>
              <p className="text-sm font-medium text-[#1F3B34]">{businessTypeLabel}</p>
              {user?.location && (
                <p className="inline-flex items-center gap-1 text-xs text-[#7A6F62]">
                  <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{user.location}</span>
                </p>
              )}
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={Edit3}
            onClick={onEditProfile}
            className="shrink-0 border-[#D5CFC2] bg-[#FAF7F2] text-[#1E1A16] hover:border-[#1F3B34] hover:bg-[#F2F7F4]"
          >
            {t('buyerProfile.editProfile')}
          </Button>
        </div>

        {/* 2. Subtle Profile Completion Indicator (only when < 100%) */}
        {percent < 100 && (
          <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-[#ECE4D6] bg-[#FAF7F2] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#1E1A16]">
                  {t('buyerProfile.profileCompletion')}
                </span>
                <span className="font-semibold text-[#1F3B34]">{percent}%</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#E5DDD0]">
                <div
                  style={{ width: `${percent}%` }}
                  className="h-full rounded-full bg-[#1F3B34] transition-all duration-500"
                />
              </div>
              {firstMissing && (
                <p className="mt-1.5 text-[11px] text-[#7A6F62]">
                  {t('buyerProfile.completionHintMissing', {
                    field: t(firstMissing.labelKey),
                  })}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onEditProfile}
              className="shrink-0 text-xs font-semibold text-[#1F3B34] underline-offset-4 hover:underline cursor-pointer"
            >
              {t('buyerProfile.completeProfile')} →
            </button>
          </div>
        )}
      </section>

      {/* 3. Compact Clickable Account Summary Shortcuts */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {summaryShortcuts.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className="group flex items-center justify-between gap-3 rounded-2xl border border-[#E6DDD0] bg-white px-4 py-3.5 transition hover:-translate-y-0.5 hover:border-[#1F3B34]/45 hover:shadow-[0_12px_26px_-18px_rgba(31,59,52,0.28)]"
            >
              <div className="min-w-0">
                <p className="truncate text-[11.5px] font-medium text-[#7A6F62]">
                  {item.label}
                </p>
                <p className="mt-0.5 font-display text-2xl font-medium leading-tight text-[#1E1A16]">
                  {item.value}
                </p>
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F2F7F4] text-[#1F3B34] transition group-hover:bg-[#1F3B34] group-hover:text-white">
                <Icon className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </div>

      {/* 4. Secondary Account Navigation Tabs */}
      <nav
        aria-label="Buyer account center navigation"
        className="flex gap-1 overflow-x-auto border-b border-[#E6DDD0] [scrollbar-width:none]"
      >
        {tabs.map((item) => {
          const Icon = item.icon;
          if (item.external) {
            return (
              <Link
                key={item.to}
                to={item.to}
                className="relative inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap px-4 text-sm font-medium text-[#6D6255] transition-colors hover:text-[#1E1A16]"
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
                <span>{item.label}</span>
                {counts.cart > 0 && (
                  <span className="rounded-full bg-[#F2ECE1] px-2 py-0.5 text-[10.5px] font-semibold text-[#52493F]">
                    {counts.cart}
                  </span>
                )}
              </Link>
            );
          }

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={Boolean(item.end)}
              className={({ isActive }) =>
                cn(
                  'relative inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap px-4 text-sm font-medium transition-colors',
                  isActive ? 'font-semibold text-[#1F3B34]' : 'text-[#6D6255] hover:text-[#1E1A16]'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="buyer-account-active-tab"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-x-2 bottom-0 h-[2.5px] rounded-t-full bg-[#1F3B34]"
                    />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
