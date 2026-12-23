import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Search,
  Settings,
  ShoppingCart,
  Sparkles,
  User,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCommerce } from '../../context/CommerceContext';
import { useDeals } from '../../context/DealsContext';
import { useLanguage } from '../../hooks/useLanguage';
import { GlobalLanguageSelector } from '../common/GlobalLanguageSelector';
import { EDITORIAL_EASE } from '../common/MotionPrimitives';

export function DashboardHeader({
  title = 'Good morning, Artisan',
  subtitle = 'Here is a calm overview of your craft store and AI assistant today.',
  searchQuery,
  onSearchChange,
  onOpenMobileMenu,
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { cartCount } = useCommerce();
  const { notifications, markNotificationRead, markAllNotificationsRead } = useDeals();
  const { t } = useLanguage();
  const displayName = user?.name || 'Artisan';
  const displayShortName = user?.shortName || displayName.split(' ')[0] || 'Artisan';
  const displayInitials = user?.initials || 'AR';
  const displayCluster = user?.location || 'India';
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const handleLogout = () => {
    setProfileOpen(false);
    logout();
    navigate('/');
  };

  useEffect(() => {
    const handleOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-[#E8E0D4]/85 bg-[#FAF7F2]/90 backdrop-blur-md">
      <div className="mx-auto flex h-[74px] max-w-[1360px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Mobile Menu + Greeting */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#E8E0D4] bg-white text-[#1E1A16] transition hover:bg-[#F2ECE1] md:hidden cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <h1 className="truncate font-display text-xl font-medium tracking-[-0.025em] text-[#1E1A16] sm:text-2xl">
              {title}
            </h1>
            <p className="hidden truncate text-xs text-[#7A6F62] sm:block sm:text-[13px]">
              {subtitle}
            </p>
          </div>
        </div>

        {/* Right: Language Switcher, Search, Notifications, Profile Dropdown */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <GlobalLanguageSelector compact />

          {/* Cart icon for Artisans purchasing from fellow makers */}
          <Link
            to="/buyer/cart"
            aria-label={`${t('cart.title')} (${cartCount})`}
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#E8E0D4] bg-white text-[#52493F] transition hover:border-[#B8502C] hover:text-[#963E1F]"
          >
            <ShoppingCart className="h-[18px] w-[18px]" aria-hidden="true" />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#B8502C] px-1 text-[10px] font-bold text-white shadow-sm">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Desktop Search */}
          <label className="relative hidden items-center lg:flex">
            <Search
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#7A6F62]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchChange?.(event.target.value)}
              placeholder={t('dashboard.searchPlaceholder')}
              className="min-h-[42px] w-[240px] rounded-full border border-[#E8E0D4] bg-white pl-10 pr-4 text-sm text-[#1E1A16] placeholder:text-[#9C9182] shadow-[0_2px_8px_-4px_rgba(30,26,22,0.06)] transition focus:w-[270px] focus:border-[#B8502C] focus:outline-none focus:ring-2 focus:ring-[#B8502C]/15"
            />
          </label>

          {/* Tablet/Mobile Search Toggle */}
          <button
            type="button"
            onClick={() => setMobileSearchOpen((prev) => !prev)}
            aria-label="Toggle search"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E8E0D4] bg-white text-[#52493F] transition hover:border-[#D7CCB9] hover:text-[#1E1A16] lg:hidden cursor-pointer"
          >
            <Search className="h-[18px] w-[18px]" />
          </button>

          {/* Notifications */}
          <div ref={notifRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((prev) => !prev);
                setProfileOpen(false);
              }}
              aria-label="View notifications"
              aria-expanded={notifOpen}
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#E8E0D4] bg-white text-[#52493F] transition hover:border-[#D7CCB9] hover:text-[#1E1A16] cursor-pointer"
            >
              <Bell className="h-[18px] w-[18px]" />
              {unreadCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[#B8502C] ring-2 ring-white"
                />
              )}
            </button>

            <AnimatePresence>
              {notifOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                  className="absolute right-0 mt-2.5 w-[320px] max-w-[calc(100vw-2rem)] rounded-[22px] border border-[#E8E0D4] bg-white p-3 shadow-[0_24px_60px_-18px_rgba(30,26,22,0.22)]"
                >
                  <div className="flex items-center justify-between gap-2 px-2 pb-2 pt-1">
                    <p className="text-sm font-semibold text-[#1E1A16]">Notifications</p>
                    <div className="flex items-center gap-2">
                      {unreadCount > 0 && (
                        <>
                          <span className="rounded-full bg-[#F7E6DE] px-2 py-0.5 text-[10px] font-semibold text-[#963E1F]">
                            {unreadCount} New
                          </span>
                          <button
                            type="button"
                            onClick={() => markAllNotificationsRead()}
                            className="text-[11px] font-semibold text-[#1F3B34] hover:underline cursor-pointer"
                          >
                            Mark all read
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  {notifications.length === 0 ? (
                    <p className="rounded-2xl bg-[#FAF7F2] px-3 py-5 text-center text-xs text-[#7A6F62]">
                      No notifications yet — new orders, offers, and status updates appear here.
                    </p>
                  ) : (
                    <div className="max-h-72 space-y-1 overflow-y-auto">
                      {notifications.slice(0, 12).map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            if (!item.isRead) markNotificationRead(item.id);
                          }}
                          className={`w-full rounded-2xl p-2.5 text-left transition hover:bg-[#FAF7F2] cursor-pointer ${
                            item.isRead ? 'opacity-75' : 'bg-[#FCF6F2]'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#F4EBD9] text-[#7D5B26]">
                              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="text-[13px] font-medium leading-snug text-[#1E1A16]">
                                {item.title || item.message}
                              </p>
                              {item.title && item.message && (
                                <p className="mt-0.5 text-[11.5px] leading-snug text-[#52493F]">
                                  {item.message}
                                </p>
                              )}
                              <p className="mt-0.5 text-[10.5px] text-[#7A6F62]">{item.time}</p>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Profile Dropdown */}
          <div ref={profileRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileOpen((prev) => !prev);
                setNotifOpen(false);
              }}
              aria-expanded={profileOpen}
              aria-label="Open artisan profile menu"
              className="flex min-h-[42px] items-center gap-2.5 rounded-full border border-[#E8E0D4] bg-white p-1 pr-2.5 transition hover:border-[#D7CCB9] sm:pr-3 cursor-pointer"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#B8502C] font-display text-xs font-medium text-[#FAF7F2]">
                {displayInitials}
              </span>
              <span className="hidden text-left sm:block">
                <span className="block text-xs font-semibold leading-tight text-[#1E1A16]">
                  {displayShortName}
                </span>
                <span className="block text-[10px] font-bold uppercase tracking-[0.08em] text-[#963E1F]">
                  Artisan
                </span>
              </span>
              <ChevronDown className="hidden h-3.5 w-3.5 text-[#7A6F62] sm:block" aria-hidden="true" />
            </button>

            <AnimatePresence>
              {profileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                  className="absolute right-0 mt-2.5 w-56 rounded-[20px] border border-[#E8E0D4] bg-white p-2 shadow-[0_24px_60px_-18px_rgba(30,26,22,0.22)]"
                >
                  <div className="border-b border-[#F2ECE1] px-3 pb-2.5 pt-2">
                    <p className="text-sm font-semibold text-[#1E1A16]">
                      {displayName}
                    </p>
                    <p className="text-xs text-[#7A6F62]">{displayCluster}</p>
                    <span className="mt-1.5 inline-flex rounded-full bg-[#FCF4F0] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-[#963E1F]">
                      Artisan
                    </span>
                  </div>
                  <div className="mt-1 space-y-0.5">
                    <Link
                      to="/artisan/profile"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#52493F] transition hover:bg-[#FAF7F2] hover:text-[#1E1A16]"
                    >
                      <User className="h-4 w-4" aria-hidden="true" />
                      <span>{t('nav.profile')}</span>
                    </Link>
                    <Link
                      to="/artisan/profile/settings"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#52493F] transition hover:bg-[#FAF7F2] hover:text-[#1E1A16]"
                    >
                      <Settings className="h-4 w-4" aria-hidden="true" />
                      <span>{t('nav.account')}</span>
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-[#963E1F] transition hover:bg-[#F7E6DE]/60 cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      <span>{t('nav.logout')}</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Expandable Search Bar on Mobile/Tablet */}
      <AnimatePresence>
        {mobileSearchOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-t border-[#E8E0D4] bg-[#FAF7F2] px-4 py-3 lg:hidden"
          >
            <label className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#7A6F62]"
                aria-hidden="true"
              />
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(event) => onSearchChange?.(event.target.value)}
                placeholder="Search your products…"
                className="min-h-[44px] w-full rounded-full border border-[#E8E0D4] bg-white pl-10 pr-4 text-sm text-[#1E1A16] placeholder:text-[#9C9182] focus:border-[#B8502C] focus:outline-none"
              />
            </label>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
