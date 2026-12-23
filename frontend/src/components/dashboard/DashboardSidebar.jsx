import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calculator,
  Compass,
  Handshake,
  LayoutDashboard,
  Languages,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  PlusCircle,
  Settings,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../hooks/useLanguage';
import { DASHBOARD_NAV_ITEMS, ARTISAN_PROFILE } from '../../data/dummyData';
import { cn } from '../../utils/cn';
import { EDITORIAL_EASE } from '../common/MotionPrimitives';

const ICON_MAP = {
  LayoutDashboard,
  Handshake,
  Package,
  PlusCircle,
  Sparkles,
  Languages,
  Calculator,
  Compass,
  User,
  Settings,
};

const NAV_LABEL_KEY = {
  dashboard: 'nav.dashboard',
  products: 'nav.myProducts',
  'add-product': 'nav.addProduct',
  'buyer-offers': 'nav.buyerOffers',
  studio: 'nav.aiImageStudio',
  cataloger: 'nav.cataloger',
  pricing: 'nav.pricing',
  marketplace: 'nav.marketplace',
  profile: 'nav.profile',
  settings: 'nav.settings',
};

function NavItem({ item, label, active, collapsed, onClick }) {
  const Icon = ICON_MAP[item.icon] || LayoutDashboard;

  return (
    <Link
      to={item.to}
      onClick={onClick}
      title={collapsed ? item.label : undefined}
      className={cn(
        'group relative flex min-h-[44px] items-center rounded-2xl transition-colors duration-200',
        collapsed ? 'justify-center px-0' : 'gap-3 px-3.5',
        active
          ? 'text-[#1E1A16]'
          : 'text-[#52493F] hover:bg-[#F2ECE1]/75 hover:text-[#1E1A16]'
      )}
    >
      {active && (
        <motion.span
          layoutId="dashboard-sidebar-active"
          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
          className="absolute inset-0 rounded-2xl border border-[#E5D5BE] bg-white shadow-[0_6px_18px_-10px_rgba(30,26,22,0.16)]"
          aria-hidden="true"
        />
      )}

      <span
        className={cn(
          'relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-colors',
          active
            ? item.accent === 'terracotta'
              ? 'bg-[#B8502C] text-white'
              : 'bg-[#1E1A16] text-[#FAF7F2]'
            : 'bg-transparent text-[#7A6F62] group-hover:text-[#1E1A16]'
        )}
      >
        <Icon className="h-[18px] w-[18px]" strokeWidth={1.85} aria-hidden="true" />
      </span>

      {!collapsed && (
        <span
          className={cn(
            'relative z-10 flex-1 truncate text-[14px]',
            active ? 'font-semibold text-[#1E1A16]' : 'font-medium'
          )}
        >
          {label || item.label}
        </span>
      )}

      {!collapsed && item.badge && (
        <span className="relative z-10 rounded-full bg-[#F7E6DE] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#963E1F]">
          {item.badge}
        </span>
      )}
    </Link>
  );
}

function SidebarContent({ collapsed, onToggleCollapse, onItemClick, showClose, onClose }) {
  const location = useLocation();
  const { user } = useAuth();
  const { t } = useLanguage();
  const displayName = user?.name || ARTISAN_PROFILE.name;
  const displayInitials = user?.initials || ARTISAN_PROFILE.initials;
  const displayCluster = user?.location || ARTISAN_PROFILE.cluster;
  const displaySlug = user?.artisanSlug || ARTISAN_PROFILE.slug;

  const mainItems = DASHBOARD_NAV_ITEMS.filter((item) => item.group === 'main');
  const aiItems = DASHBOARD_NAV_ITEMS.filter((item) => item.group === 'ai');
  const accountItems = DASHBOARD_NAV_ITEMS.filter((item) => item.group === 'account').map(
    (item) =>
      item.id === 'profile'
        ? { ...item, to: '/artisan/profile' }
        : item.id === 'settings'
        ? { ...item, to: '/artisan/profile/settings' }
        : item
  );

  const isActive = (item) => {
    if (item.id === 'settings') return location.pathname === '/artisan/profile/settings';
    if (item.id === 'marketplace') {
      return (
        location.pathname === '/marketplace' ||
        location.pathname.startsWith('/marketplace/product/')
      );
    }
    if (item.id === 'profile') {
      return (
        location.pathname.startsWith('/artisan/profile') &&
        location.pathname !== '/artisan/profile/settings'
      );
    }
    return location.pathname === item.to;
  };

  return (
    <div className="flex h-full flex-col bg-[#FBF8F3]">
      {/* Brand Header */}
      <div
        className={cn(
          'flex h-[74px] shrink-0 items-center border-b border-[#E8E0D4]/80',
          collapsed ? 'justify-center px-3' : 'justify-between px-5'
        )}
      >
        {collapsed ? (
          <Link to="/" aria-label="KalaSangam Home" className="group inline-flex">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1E1A16] shadow-[0_6px_16px_-6px_rgba(30,26,22,0.45)]">
              <svg viewBox="0 0 32 32" fill="none" className="h-6 w-6" aria-hidden="true">
                <path
                  d="M7 25V14.5C7 9.5 11.2 6.8 16 4.8C20.8 6.8 25 9.5 25 14.5V25"
                  stroke="#FAF7F2"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M6.5 22.5C10.5 17.5 21.5 17.5 25.5 22.5"
                  stroke="#B88B4A"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <circle cx="16" cy="13.5" r="2.6" fill="#C9603B" />
              </svg>
            </span>
          </Link>
        ) : (
          <BrandLogo size="sm" />
        )}

        {showClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation drawer"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E8E0D4] bg-white text-[#52493F] transition hover:text-[#1E1A16] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Navigation Groups */}
      <nav
        aria-label="Artisan workspace navigation"
        className="flex-1 space-y-6 overflow-y-auto px-3 py-5"
      >
        <div className="space-y-1">
          {!collapsed && (
            <p className="mb-2 px-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7A6F62]">
              {t('nav.workspace')}
            </p>
          )}
          {mainItems.map((item) => (
            <NavItem
              key={item.id}
              item={item}
              label={t(NAV_LABEL_KEY[item.id] || 'nav.dashboard')}
              active={isActive(item)}
              collapsed={collapsed}
              onClick={onItemClick}
            />
          ))}
        </div>

        <div className="space-y-1">
          {!collapsed && (
            <p className="mb-2 px-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7A6F62]">
              {t('nav.aiTools')}
            </p>
          )}
          {aiItems.map((item) => (
            <NavItem
              key={item.id}
              item={item}
              label={t(NAV_LABEL_KEY[item.id] || 'nav.aiStudio')}
              active={isActive(item)}
              collapsed={collapsed}
              onClick={onItemClick}
            />
          ))}
        </div>

        <div className="space-y-1">
          {!collapsed && (
            <p className="mb-2 px-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7A6F62]">
              {t('nav.account')}
            </p>
          )}
          {accountItems.map((item) => (
            <NavItem
              key={item.id}
              item={item}
              label={t(NAV_LABEL_KEY[item.id] || 'nav.profile')}
              active={isActive(item)}
              collapsed={collapsed}
              onClick={onItemClick}
            />
          ))}
        </div>
      </nav>

      {/* Bottom Profile Summary & Collapse Toggle */}
      <div className="shrink-0 border-t border-[#E8E0D4]/80 p-3">
        {!collapsed && (
          <div className="mb-2 flex items-center gap-3 rounded-2xl border border-[#E8E0D4] bg-white p-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#B8502C] font-display text-sm font-medium text-[#FAF7F2]">
              {displayInitials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-[#1E1A16]">
                {displayName}
              </p>
              <p className="truncate text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#963E1F]">
                Artisan · <span className="font-normal normal-case tracking-normal text-[#7A6F62]">{displayCluster}</span>
              </p>
            </div>
          </div>
        )}

        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={cn(
              'flex min-h-[40px] w-full items-center rounded-xl text-xs font-medium text-[#52493F] transition hover:bg-[#F2ECE1] hover:text-[#1E1A16] cursor-pointer',
              collapsed ? 'justify-center px-0' : 'gap-2.5 px-3'
            )}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            ) : (
              <>
                <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
                <span>{t('nav.collapseSidebar')}</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}

export function DashboardSidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) {
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onCloseMobile?.();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen, onCloseMobile]);

  return (
    <>
      {/* Desktop & Tablet Sidebar */}
      <aside
        className={cn(
          'sticky top-0 hidden h-screen shrink-0 border-r border-[#E8E0D4] transition-[width] duration-300 ease-out md:block',
          collapsed ? 'w-[80px]' : 'w-[262px]'
        )}
      >
        <SidebarContent collapsed={collapsed} onToggleCollapse={onToggleCollapse} />
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Workspace menu">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={onCloseMobile}
              className="absolute inset-0 bg-[#1E1A16]/45 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
              className="relative z-10 h-full w-[284px] max-w-[85vw] border-r border-[#E8E0D4] shadow-[0_24px_64px_-12px_rgba(30,26,22,0.3)]"
            >
              <SidebarContent
                collapsed={false}
                onItemClick={onCloseMobile}
                showClose
                onClose={onCloseMobile}
              />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
