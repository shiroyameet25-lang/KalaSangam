import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronDown,
  Handshake,
  Heart,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingCart,
  User,
  X,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { GlobalLanguageSelector } from '../common/GlobalLanguageSelector';
import { prefetchRoute } from '../../utils/routePrefetch';
import { Button } from '../ui/Button';
import { useScrolled } from '../../hooks/useScrolled';
import { useAuth } from '../../context/AuthContext';
import { useCommerce } from '../../context/CommerceContext';
import { useLanguage } from '../../hooks/useLanguage';
import { cn } from '../../utils/cn';

const PUBLIC_NAV_KEYS = [
  { labelKey: 'nav.home', to: '/' },
  { labelKey: 'nav.features', to: '/#features', hash: 'features' },
  { labelKey: 'nav.marketplace', to: '/marketplace' },
  { labelKey: 'nav.about', to: '/#about', hash: 'about' },
];

const ARTISAN_NAV_LINKS = [
  { labelKey: 'nav.dashboard', to: '/dashboard' },
  { labelKey: 'nav.myProducts', to: '/my-products' },
  { labelKey: 'nav.addProduct', to: '/add-product' },
  { labelKey: 'nav.buyerOffers', to: '/buyer-offers' },
  { labelKey: 'nav.aiStudio', to: '/ai-image-studio' },
  { labelKey: 'nav.marketplace', to: '/marketplace' },
  { labelKey: 'nav.profile', to: '/artisan/profile', isProfile: true },
];

const BUYER_NAV_LINKS = [
  { labelKey: 'nav.marketplace', to: '/marketplace' },
];

const BUYER_DROPDOWN_ITEMS = [
  { labelKey: 'buyerProfile.profileTab', to: '/buyer/profile', icon: User, match: (p) => p === '/buyer/profile' || p === '/profile/buyer' },
  { labelKey: 'buyerProfile.ordersTab', to: '/buyer/profile/orders', icon: Package, match: (p) => p.startsWith('/buyer/profile/orders') || p.startsWith('/buyer/orders/') || p === '/orders' || p === '/buyer/profile/purchases' },
  { labelKey: 'buyerProfile.myDeals', to: '/buyer/profile/deals', icon: Handshake, match: (p) => p.startsWith('/buyer/profile/deals') || p === '/my-deals' },
  { labelKey: 'buyerProfile.savedTab', to: '/buyer/profile/saved', icon: Heart, match: (p) => p.startsWith('/buyer/profile/saved') || p === '/saved' },
  { labelKey: 'buyerProfile.cart', to: '/buyer/cart', icon: ShoppingCart, match: (p) => p === '/buyer/cart' || p === '/cart' },
  { labelKey: 'buyerProfile.settings', to: '/buyer/profile/settings', icon: Settings, match: (p) => p.startsWith('/buyer/profile/settings') },
];

export function Navbar({ onOpenLogin }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const profileRef = useRef(null);

  const scrolled = useScrolled(20);
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, isArtisan, isBuyer, user, logout } = useAuth();
  const { cartCount } = useCommerce();
  const { t } = useLanguage();

  useEffect(() => {
    if (location.pathname !== '/') {
      setPastHero(true);
      return;
    }
    const syncPastHero = () => {
      const threshold = Math.max(window.innerHeight * 0.72, 480);
      setPastHero(window.scrollY > threshold);
    };
    syncPastHero();
    window.addEventListener('scroll', syncPastHero, { passive: true });
    window.addEventListener('resize', syncPastHero, { passive: true });
    return () => {
      window.removeEventListener('scroll', syncPastHero);
      window.removeEventListener('resize', syncPastHero);
    };
  }, [location.pathname]);

  useEffect(() => {
    const handleOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const links = isArtisan
    ? ARTISAN_NAV_LINKS
    : isBuyer
    ? BUYER_NAV_LINKS
    : PUBLIC_NAV_KEYS;

  const handleNavClick = (event, item) => {
    setMobileOpen(false);
    if (item.hash) {
      event.preventDefault();
      const targetPage = item.to.split('#')[0] || '/';
      if (location.pathname !== targetPage) {
        navigate(`${targetPage}#${item.hash}`);
        setTimeout(() => {
          document.getElementById(item.hash)?.scrollIntoView({ behavior: 'smooth' });
        }, 160);
      } else {
        navigate(`${targetPage}#${item.hash}`, { replace: true });
        document.getElementById(item.hash)?.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const handleLogout = () => {
    setProfileOpen(false);
    setMobileOpen(false);
    logout();
    navigate('/');
  };

  const isOverDarkHero = location.pathname === '/' && !pastHero;

  return (
    <motion.header
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.45 }}
      className={cn(
        'sticky top-0 z-40 w-full transition-all duration-500 ease-out',
        isOverDarkHero
          ? scrolled
            ? 'border-b border-transparent bg-[#140F0B]/58 backdrop-blur-md'
            : 'border-b border-transparent bg-[#140F0B]/28 backdrop-blur-sm'
          : scrolled
          ? 'border-b border-[#E8E0D4]/65 bg-[#FAF7F2]/92 backdrop-blur-xl shadow-[0_8px_32px_-20px_rgba(30,26,22,0.18)]'
          : 'border-b border-transparent bg-[#FAF7F2]/90 backdrop-blur-md'
      )}
    >
      <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-7">
        <BrandLogo inverted={isOverDarkHero} to={isBuyer ? '/marketplace' : '/'} />

        {/* Desktop Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-0.5 lg:flex"
        >
          {links.map((item) => {
            const currentHash = location.hash.replace('#', '');
            const isActive = item.hash
              ? location.pathname === item.to.split('#')[0] && currentHash === item.hash
              : item.isProfile && isArtisan
              ? location.pathname.startsWith('/artisan/profile') ||
                location.pathname === '/profile/artisan'
              : location.pathname === item.to;
            return (
              <Link
                key={item.labelKey}
                to={item.to}
                onMouseEnter={() => prefetchRoute(item.to)}
                onFocus={() => prefetchRoute(item.to)}
                onClick={(event) => handleNavClick(event, item)}
                className={cn(
                  'relative whitespace-nowrap rounded-full font-medium transition-colors duration-200',
                  isArtisan ? 'px-2.5 py-2 text-[12.5px] xl:px-3 xl:text-[13px]' : 'px-3 py-2 text-[13px]',
                  isOverDarkHero
                    ? isActive
                      ? 'text-white'
                      : 'text-[#FAF7F2]/84 hover:bg-white/10 hover:text-white'
                    : isActive
                    ? 'text-[#1E1A16]'
                    : 'text-[#52493F] hover:bg-[#F2ECE1]/70 hover:text-[#1E1A16]'
                )}
              >
                {t(item.labelKey)}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-dot"
                    className={cn(
                      'absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full',
                      isOverDarkHero
                        ? 'bg-[#DFB97E]'
                        : isBuyer
                        ? 'bg-[#1F3B34]'
                        : 'bg-[#B8502C]'
                    )}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Right Side */}
        <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
          <GlobalLanguageSelector inverted={isOverDarkHero} />

          <Link
            to="/buyer/cart"
            onMouseEnter={() => prefetchRoute('/buyer/cart')}
            onFocus={() => prefetchRoute('/buyer/cart')}
            aria-label={`${t('cart.title')} (${cartCount})`}
            className={cn(
              'relative inline-flex h-[40px] w-[40px] items-center justify-center rounded-full border transition-all duration-200',
              isOverDarkHero
                ? 'border-[#F2DEC0]/35 bg-[#17120E]/40 text-[#FAF7F2] backdrop-blur-sm hover:border-[#DFB97E] hover:bg-white/15'
                : 'border-[#DFD5C5] bg-white/90 text-[#1E1A16] hover:border-[#B8502C]/60 hover:text-[#963E1F]'
            )}
          >
            <ShoppingCart className="h-4 w-4" aria-hidden="true" />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#B8502C] px-1 text-[10px] font-bold text-white shadow-sm">
                {cartCount}
              </span>
            )}
          </Link>

          {!isAuthenticated ? (
            <button
              type="button"
              onClick={onOpenLogin}
              className={cn(
                'group inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-full border px-5 text-[13px] font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8502C]/40 cursor-pointer',
                isOverDarkHero
                  ? 'border-[#F2DEC0]/40 bg-[#17120E]/45 text-[#FAF7F2] backdrop-blur-sm hover:border-[#DFB97E] hover:bg-[#FAF7F2]/14 hover:text-white'
                  : 'border-[#DFD5C5] bg-white/90 text-[#1E1A16] shadow-[0_1px_2px_rgba(30,26,22,0.04)] hover:border-[#B8502C]/60 hover:bg-[#FCF4F0] hover:text-[#963E1F]'
              )}
            >
              <span>{t('nav.login')}</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          ) : (
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                aria-expanded={profileOpen}
                className={cn(
                  'flex min-h-[42px] items-center gap-2.5 rounded-full border p-1 pr-3 transition cursor-pointer',
                  isOverDarkHero
                    ? 'border-white/25 bg-[#1A1410]/60 text-white backdrop-blur-md hover:bg-[#1A1410]/80'
                    : 'border-[#E5DCCD] bg-white text-[#1E1A16] hover:border-[#D7CCB9]'
                )}
              >
                <span
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-full font-display text-xs font-medium text-white',
                    isArtisan ? 'bg-[#B8502C]' : 'bg-[#1F3B34]'
                  )}
                >
                  {user?.initials || 'KS'}
                </span>
                <span className="text-left leading-tight">
                  <span className="block text-xs font-semibold">{user?.shortName}</span>
                  <span
                    className={cn(
                      'block text-[10px] font-bold uppercase tracking-[0.08em]',
                      isOverDarkHero
                        ? isArtisan
                          ? 'text-[#F2C3AC]'
                          : 'text-[#B5DACD]'
                        : isArtisan
                        ? 'text-[#963E1F]'
                        : 'text-[#1F3B34]'
                    )}
                  >
                    {isArtisan ? t('auth.roleArtisanLabel') : t('auth.roleBuyerLabel')}
                  </span>
                </span>
                <ChevronDown className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.18 }}
                    className="absolute right-0 mt-2.5 w-56 rounded-[20px] border border-[#E8E0D4] bg-white p-2 text-[#1E1A16] shadow-[0_24px_60px_-18px_rgba(30,26,22,0.22)]"
                  >
                    <div className="border-b border-[#F2ECE1] px-3 pb-2.5 pt-2">
                      <p className="text-sm font-semibold">{user?.name}</p>
                      <span
                        className={cn(
                          'mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em]',
                          isArtisan
                            ? 'bg-[#FCF4F0] text-[#963E1F]'
                            : 'bg-[#F2F7F4] text-[#1F3B34]'
                        )}
                      >
                        {isArtisan ? t('auth.artisanBadge') : t('auth.buyerBadge')}
                      </span>
                    </div>

                    <div className="mt-1 space-y-0.5">
                      {isBuyer ? (
                        <>
                          <p className="px-3 pb-1 pt-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
                            {t('nav.account')}
                          </p>
                          {BUYER_DROPDOWN_ITEMS.map(({ labelKey, to, icon: ItemIcon, match }) => {
                            const active = match(location.pathname);
                            return (
                              <Link
                                key={to}
                                to={to}
                                onMouseEnter={() => prefetchRoute(to)}
                                onFocus={() => prefetchRoute(to)}
                                onClick={() => setProfileOpen(false)}
                                aria-current={active ? 'page' : undefined}
                                className={cn(
                                  'flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors',
                                  active
                                    ? 'bg-[#F2F7F4] font-semibold text-[#1F3B34]'
                                    : 'text-[#52493F] hover:bg-[#FAF7F2] hover:text-[#1E1A16]'
                                )}
                              >
                                <ItemIcon className="h-4 w-4" aria-hidden="true" />
                                <span>{t(labelKey)}</span>
                              </Link>
                            );
                          })}
                          <div className="my-1.5 border-t border-[#F2ECE1]" />
                        </>
                      ) : (
                        <>
                          <Link
                            to="/artisan/profile"
                            onClick={() => setProfileOpen(false)}
                            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#52493F] hover:bg-[#FAF7F2] hover:text-[#1E1A16]"
                          >
                            <User className="h-4 w-4" aria-hidden="true" />
                            <span>{t('nav.profile')}</span>
                          </Link>
                          <Link
                            to="/artisan/profile/settings"
                            onClick={() => setProfileOpen(false)}
                            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#52493F] hover:bg-[#FAF7F2] hover:text-[#1E1A16]"
                          >
                            <Settings className="h-4 w-4" aria-hidden="true" />
                            <span>{t('nav.account')}</span>
                          </Link>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-[#963E1F] hover:bg-[#F7E6DE]/60 cursor-pointer"
                      >
                        <LogOut className="h-4 w-4" aria-hidden="true" />
                        <span>{t('nav.logout')}</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Mobile Right: Compact Language Switcher + Cart + Menu Toggle */}
        <div className="flex items-center gap-2 lg:hidden">
          <GlobalLanguageSelector inverted={isOverDarkHero} compact />
          <Link
            to="/buyer/cart"
            onMouseEnter={() => prefetchRoute('/buyer/cart')}
            onFocus={() => prefetchRoute('/buyer/cart')}
            aria-label={`${t('cart.title')} (${cartCount})`}
            className={cn(
              'relative inline-flex h-10 w-10 items-center justify-center rounded-full border transition',
              isOverDarkHero
                ? 'border-white/25 bg-[#15110E]/35 text-white backdrop-blur-sm hover:bg-white/15'
                : 'border-[#E8E0D4] bg-white text-[#1E1A16] hover:bg-[#F2ECE1]'
            )}
          >
            <ShoppingCart className="h-4 w-4" aria-hidden="true" />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#B8502C] px-1 text-[10px] font-bold text-white shadow-sm">
                {cartCount}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={cn(
              'inline-flex h-11 w-11 items-center justify-center rounded-full border transition cursor-pointer',
              isOverDarkHero
                ? 'border-white/25 bg-[#15110E]/35 text-white backdrop-blur-sm hover:bg-white/15'
                : 'border-[#E8E0D4] bg-white text-[#1E1A16] hover:bg-[#F2ECE1]'
            )}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-b border-[#E8E0D4] bg-[#FAF7F2] lg:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-1 px-5 pb-6 pt-3 sm:px-8">
              {isAuthenticated && (
                <div className="mb-2 flex items-center gap-3 rounded-2xl border border-[#E8E0D4] bg-white p-3">
                  <span
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-full font-display text-sm font-medium text-white',
                      isArtisan ? 'bg-[#B8502C]' : 'bg-[#1F3B34]'
                    )}
                  >
                    {user?.initials}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[#1E1A16]">{user?.name}</p>
                    <p
                      className={cn(
                        'text-[10.5px] font-bold uppercase tracking-[0.12em]',
                        isArtisan ? 'text-[#963E1F]' : 'text-[#1F3B34]'
                      )}
                    >
                      {isArtisan ? t('auth.roleArtisanLabel') : t('auth.roleBuyerLabel')}
                    </p>
                  </div>
                </div>
              )}

              {links.map((item) => (
                <Link
                  key={item.labelKey}
                  to={item.to}
                  onClick={(event) => handleNavClick(event, item)}
                  className="flex min-h-[44px] items-center rounded-2xl px-4 text-[15px] font-medium text-[#1E1A16] transition hover:bg-[#F2ECE1]"
                >
                  {t(item.labelKey)}
                </Link>
              ))}

              {isBuyer && (
                <div className="mt-2 border-t border-[#E8E0D4] pt-2">
                  <p className="px-4 py-1 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
                    {t('nav.account')}
                  </p>
                  {BUYER_DROPDOWN_ITEMS.map(({ labelKey, to, icon: ItemIcon, match }) => {
                    const active = match(location.pathname);
                    return (
                      <Link
                        key={to}
                        to={to}
                        onClick={() => setMobileOpen(false)}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          'flex min-h-[42px] items-center gap-2.5 rounded-2xl px-4 text-sm font-medium transition',
                          active
                            ? 'bg-[#F2F7F4] font-semibold text-[#1F3B34]'
                            : 'text-[#52493F] hover:bg-[#F2ECE1] hover:text-[#1E1A16]'
                        )}
                      >
                        <ItemIcon className="h-4 w-4" aria-hidden="true" />
                        <span>{t(labelKey)}</span>
                      </Link>
                    );
                  })}
                </div>
              )}

              <div className="mt-4 border-t border-[#E8E0D4] pt-4">
                {!isAuthenticated ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="md"
                    rightIcon={ArrowRight}
                    className="w-full bg-white"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenLogin?.();
                    }}
                  >
                    {t('nav.login')}
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    size="md"
                    leftIcon={LogOut}
                    className="w-full border-[#E9D0C2] text-[#963E1F]"
                    onClick={handleLogout}
                  >
                    {t('nav.logout')}
                  </Button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
