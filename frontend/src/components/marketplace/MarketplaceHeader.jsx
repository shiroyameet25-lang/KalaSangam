import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowLeft, ChevronRight, Compass, Plus, Sparkles } from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { SearchBar } from './SearchBar';
import { MEDIA } from '../../data/dummyData';
import { useAuth } from '../../context/AuthContext';
import { EDITORIAL_EASE, FadeUp } from '../common/MotionPrimitives';
import { useLanguage } from '../../hooks/useLanguage';

/**
 * Breadcrumb, Marketplace title/search row, and tasteful 3D hero showcase banner.
 */
export function MarketplaceHeader({
  searchQuery,
  onSearchChange,
  onExploreOpportunities,
  activeRegion = 'All Regions',
  regionTitle = '',
  regionSummary = '',
}) {
  const { t } = useLanguage();
  const { isArtisan, isBuyer } = useAuth();
  const homePath = isArtisan ? '/dashboard' : '/';
  const homeLabel = isArtisan ? t('nav.dashboard') : t('nav.home');
  const stageRef = useRef(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);

  const spring = { stiffness: 160, damping: 24, mass: 0.7 };
  const rotateY = useSpring(useTransform(px, [0, 1], [-6, 6]), spring);
  const rotateX = useSpring(useTransform(py, [0, 1], [5, -5]), spring);
  const floatLeftX = useSpring(useTransform(px, [0, 1], [-8, 8]), spring);
  const floatRightX = useSpring(useTransform(px, [0, 1], [10, -10]), spring);

  const handleMove = (event) => {
    const el = stageRef.current;
    if (!el || event.pointerType === 'touch') return;
    const rect = el.getBoundingClientRect();
    px.set((event.clientX - rect.left) / rect.width);
    py.set((event.clientY - rect.top) / rect.height);
  };

  const handleLeave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb + Back (hidden for logged-in Buyers — Marketplace is primary) */}
      {!isBuyer && (
        <FadeUp className="flex flex-wrap items-center justify-between gap-3">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs font-medium text-[#7A6F62] sm:text-[13px]"
          >
            <Link to={homePath} className="transition hover:text-[#1E1A16]">
              {homeLabel}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-[#A79B8A]" aria-hidden="true" />
            <span className="font-semibold text-[#1E1A16]">{t('marketplace.title')}</span>
          </nav>

          <Button to={homePath} variant="ghost" size="sm" leftIcon={ArrowLeft}>
            {isArtisan ? t('common.backToDashboard') : t('common.backToHome')}
          </Button>
        </FadeUp>
      )}

      {/* Title + Search Bar */}
      <FadeUp delay={0.04} className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B8502C]">
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            {t('marketplace.eyebrow')}
          </p>
          <h2 className="mt-1 font-display text-2xl font-medium tracking-[-0.025em] text-[#1E1A16] sm:text-[34px] max-w-2xl leading-[1.16]">
            {activeRegion !== 'All Regions' && regionTitle
              ? regionTitle
              : t('catalog.heading', {}, "Discover handcrafted products from India's artisan communities.")}
          </h2>
          <p className="mt-1.5 max-w-xl text-[15px] text-[#52493F]">
            {activeRegion !== 'All Regions' && regionSummary
              ? regionSummary
              : t('marketplace.subtitle')}
          </p>
          <p className="mt-2.5 inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] font-medium text-[#7A6F62]">
            <span className="font-semibold uppercase tracking-[0.12em] text-[#1F3B34]">How it works:</span>
            <span>Explore</span>
            <span aria-hidden="true">→</span>
            <span>Compare</span>
            <span aria-hidden="true">→</span>
            <span>View artisan</span>
            <span aria-hidden="true">→</span>
            <span>Buy / Negotiate</span>
          </p>
        </div>

        <SearchBar
          value={searchQuery}
          onChange={onSearchChange}
          placeholder={t('catalog.searchPlaceholder', {}, 'Search crafts, artisans, materials or regions…')}
          className="lg:max-w-md"
        />
      </FadeUp>

      {/* Marketplace Hero Banner with tasteful 3D curated product cluster */}
      <motion.section
        ref={stageRef}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
        className="jaali-pattern relative overflow-hidden rounded-[28px] border border-[#E5D8C5] bg-gradient-to-br from-[#FFFFFF] via-[#FAF3E8] to-[#F1E4D1] p-6 shadow-[0_2px_12px_-2px_rgba(30,26,22,0.04),0_22px_52px_-24px_rgba(30,26,22,0.14)] sm:p-8 lg:p-10"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-[#B8502C]/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 left-8 h-56 w-56 rounded-full bg-[#1F3B34]/10 blur-3xl"
        />

        <div className="relative grid items-center gap-8 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-7">
            <Badge tone="zari" icon={Sparkles}>
              {t('marketplace.heroBadge')}
            </Badge>

            <h3 className="mt-4 font-display text-[30px] font-medium leading-[1.12] tracking-[-0.025em] text-[#1E1A16] sm:text-[38px]">
              {t('marketplace.heroTitle')}{' '}
              <span className="italic text-[#B8502C]">{t('marketplace.heroTitleAccent')}</span>
            </h3>

            <p className="mt-3.5 max-w-xl text-[15px] leading-[1.7] text-[#52493F] sm:text-[16px]">
              {t('marketplace.heroSub')}
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              {isArtisan ? (
                <Button to="/add-product" variant="primary" size="md" leftIcon={Plus}>
                  {t('dashboard.addNewProduct')}
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  leftIcon={Compass}
                  onClick={onExploreOpportunities}
                >
                  {t('marketplace.exploreFeatured')}
                </Button>
              )}
              {isArtisan ? (
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  leftIcon={Compass}
                  onClick={onExploreOpportunities}
                >
                  {t('marketplace.exploreOpportunities')}
                </Button>
              ) : isBuyer ? (
                <Button to="/saved" variant="outline" size="md">
                  {t('marketplace.viewSavedCrafts')}
                </Button>
              ) : null}
            </div>
          </div>

          {/* Subtle 3D Floating Trio of Handcrafted Products */}
          <div className="perspective-stage hidden justify-center sm:flex lg:col-span-5 lg:justify-end">
            <motion.div
              style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
              className="relative flex h-[220px] w-full max-w-[360px] items-center justify-center will-change-transform"
            >
              {/* Left back object */}
              <motion.div
                style={{ x: floatLeftX, transform: 'translateZ(12px) rotate(-7deg)' }}
                className="absolute left-0 top-8 w-[126px] overflow-hidden rounded-[20px] border-2 border-white bg-[#F2ECE1] p-1.5 shadow-[0_18px_40px_-16px_rgba(30,26,22,0.25)]"
              >
                <div className="aspect-[4/4.6] overflow-hidden rounded-[14px]">
                  <img
                    src={MEDIA.productDupatta}
                    alt="Handwoven cotton dupatta"
                    className="h-full w-full object-cover"
                  />
                </div>
              </motion.div>

              {/* Center featured arch object */}
              <div
                className="arch-frame relative z-10 w-[158px] overflow-hidden border-2 border-white bg-[#F2ECE1] p-1.5 shadow-[0_26px_54px_-18px_rgba(30,26,22,0.3)]"
                style={{ transform: 'translateZ(34px)' }}
              >
                <div className="arch-frame aspect-[4/4.6] overflow-hidden">
                  <img
                    src={MEDIA.productPottery}
                    alt="Jaipur blue pottery vase"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              {/* Right floating object */}
              <motion.div
                style={{ x: floatRightX, transform: 'translateZ(20px) rotate(6deg)' }}
                className="absolute bottom-4 right-0 w-[126px] overflow-hidden rounded-[20px] border-2 border-white bg-[#F2ECE1] p-1.5 shadow-[0_18px_40px_-16px_rgba(30,26,22,0.25)]"
              >
                <div className="aspect-[4/4.6] overflow-hidden rounded-[14px]">
                  <img
                    src={MEDIA.productBasket}
                    alt="Handmade bamboo storage basket"
                    className="h-full w-full object-cover"
                  />
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </motion.section>
    </div>
  );
}
