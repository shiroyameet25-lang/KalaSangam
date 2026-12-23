import { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowRight, Compass, Plus, Sparkles, TrendingUp } from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { MEDIA } from '../../data/dummyData';
import { EDITORIAL_EASE } from '../common/MotionPrimitives';
import { useLanguage } from '../../hooks/useLanguage';

/**
 * Calm, editorial Welcome Hero Card with a subtle 3D tilted craft composition
 * matching the Landing Page's warm jharokha visual identity.
 */
export function WelcomeHeroCard({ readinessPct = null }) {
  const { t } = useLanguage();
  const stageRef = useRef(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);

  const spring = { stiffness: 160, damping: 26, mass: 0.7 };
  const rotateY = useSpring(useTransform(px, [0, 1], [-5, 5]), spring);
  const rotateX = useSpring(useTransform(py, [0, 1], [4, -4]), spring);
  const floatX = useSpring(useTransform(px, [0, 1], [8, -8]), spring);
  const floatY = useSpring(useTransform(py, [0, 1], [6, -6]), spring);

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
    <motion.section
      ref={stageRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
      className="jaali-pattern relative overflow-hidden rounded-[28px] border border-[#E5D8C5] bg-gradient-to-br from-[#FFFFFF] via-[#FBF6EE] to-[#F3E9DA] p-6 shadow-[0_2px_12px_-2px_rgba(30,26,22,0.04),0_22px_52px_-24px_rgba(30,26,22,0.14)] sm:p-8 lg:p-10"
    >
      {/* Subtle warm radial light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#B8502C]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 left-10 h-56 w-56 rounded-full bg-[#1F3B34]/8 blur-3xl"
      />

      <div className="relative grid items-center gap-8 lg:grid-cols-12 lg:gap-6">
        {/* Left Copy */}
        <div className="lg:col-span-7">
          <Badge tone="zari" icon={Sparkles}>
            {t('dashboard.heroBadge')}
          </Badge>

          <h2 className="mt-4 font-display text-[30px] font-medium leading-[1.12] tracking-[-0.025em] text-[#1E1A16] sm:text-[36px] lg:text-[40px]">
            {t('dashboard.heroTitle')}{' '}
            <span className="italic text-[#B8502C]">{t('dashboard.heroTitleAccent')}</span>
          </h2>

          <p className="mt-3.5 max-w-xl text-[15px] leading-[1.7] text-[#52493F] sm:text-[16px]">
            {t('dashboard.heroSub')}
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button to="/add-product" variant="primary" size="md" leftIcon={Plus}>
              {t('dashboard.addNewProduct')}
            </Button>
            <Button to="/marketplace" variant="outline" size="md" leftIcon={Compass}>
              {t('dashboard.exploreMarketplace')}
            </Button>
          </div>
        </div>

        {/* Right Subtle 3D Craft Stage */}
        <div className="perspective-stage hidden justify-end sm:flex lg:col-span-5">
          <motion.div
            style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
            className="relative w-full max-w-[320px] will-change-transform"
          >
            {/* Subtle back card frame */}
            <div
              aria-hidden="true"
              className="arch-frame absolute -left-3 bottom-3 top-3 w-full border border-[#B88B4A]/35 bg-[#EFE6D7]/70"
              style={{ transform: 'translateZ(-16px) rotate(-3deg)' }}
            />

            {/* Primary arched showcase photo */}
            <div
              className="arch-frame relative overflow-hidden border border-[#E2D8C7] bg-white p-2 shadow-[0_24px_50px_-20px_rgba(30,26,22,0.22)]"
              style={{ transform: 'translateZ(0px)' }}
            >
              <div className="arch-frame aspect-[4/3.6] overflow-hidden bg-[#EFE7D8]">
                <img
                  src={MEDIA.heroCraft}
                  alt="Curated terracotta, silk textile, and brass craft still life"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            {/* Quiet floating depth pill */}
            <motion.div
              style={{ x: floatX, y: floatY, transform: 'translateZ(30px)' }}
              className="absolute -left-6 bottom-5 flex items-center gap-2.5 rounded-2xl border border-[#C5D8D0] bg-white/95 px-3.5 py-2.5 shadow-[0_14px_34px_-14px_rgba(30,26,22,0.22)] backdrop-blur-md"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E2ECE8] text-[#1F3B34]">
                <TrendingUp className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[10px] font-medium text-[#7A6F62]">{t('dashboard.catalogReadiness')}</p>
                <p className="text-sm font-semibold leading-tight text-[#1E1A16]">
                  {readinessPct === null ? '—' : `${readinessPct}%`}{' '}
                  <span className="text-[11px] font-medium text-[#1F3B34]">
                    {readinessPct >= 75 ? t('dashboard.strong') : readinessPct >= 50 ? 'Growing' : 'Getting started'}
                  </span>
                </p>
              </div>
            </motion.div>

            {/* Small terracotta quick badge */}
            <motion.div
              style={{ x: floatX, y: floatY, transform: 'translateZ(24px)' }}
              className="absolute -right-2 top-6 flex h-10 w-10 items-center justify-center rounded-2xl border border-[#EBCAB9] bg-[#F7E6DE] text-[#B8502C] shadow-[0_12px_28px_-12px_rgba(184,80,44,0.35)]"
              aria-hidden="true"
            >
              <ArrowRight className="h-4 w-4 -rotate-45" />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
}
