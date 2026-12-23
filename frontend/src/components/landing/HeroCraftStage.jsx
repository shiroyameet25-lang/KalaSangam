import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import { BadgeCheck, Globe, Sparkles, TrendingUp } from 'lucide-react';
import { MEDIA, MULTILINGUAL_SAMPLES } from '../../data/dummyData';
import { EDITORIAL_EASE } from '../common/MotionPrimitives';

const LANG_KEYS = ['en', 'hi', 'gu'];

/**
 * Tactile 3D Hero Stage: Indian jharokha-inspired arched frame with layered
 * depth micro-cards that gently respond to pointer movement.
 */
export function HeroCraftStage() {
  const stageRef = useRef(null);
  const [lang, setLang] = useState('en');
  const activeSample = MULTILINGUAL_SAMPLES[lang];

  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);

  const spring = { stiffness: 150, damping: 24, mass: 0.7 };
  const rotateY = useSpring(useTransform(px, [0, 1], [-6, 6]), spring);
  const rotateX = useSpring(useTransform(py, [0, 1], [5, -5]), spring);

  // Subtle counter-parallax for floating 3D cards
  const cardTopX = useSpring(useTransform(px, [0, 1], [-10, 10]), spring);
  const cardTopY = useSpring(useTransform(py, [0, 1], [-8, 8]), spring);
  const cardBottomX = useSpring(useTransform(px, [0, 1], [12, -12]), spring);
  const cardBottomY = useSpring(useTransform(py, [0, 1], [8, -8]), spring);

  const handlePointerMove = (event) => {
    const el = stageRef.current;
    if (!el || event.pointerType === 'touch') return;
    const rect = el.getBoundingClientRect();
    px.set((event.clientX - rect.left) / rect.width);
    py.set((event.clientY - rect.top) / rect.height);
  };

  const handlePointerLeave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <motion.div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.85, delay: 0.15, ease: EDITORIAL_EASE }}
      className="perspective-stage relative mx-auto w-full max-w-[500px] px-2 pb-12 pt-4 sm:px-6 sm:pb-10 lg:max-w-[520px]"
    >
      {/* Ambient warm backdrop glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 rounded-full bg-gradient-to-tr from-[#E8D5C0]/60 via-[#F4EBD9]/45 to-transparent blur-3xl"
      />

      {/* Secondary decorative arch outline behind the stage */}
      <div
        aria-hidden="true"
        className="arch-frame pointer-events-none absolute bottom-14 left-6 right-2 top-0 hidden border border-[#B88B4A]/35 sm:block"
      />

      {/* Main 3D tilting composition */}
      <motion.div
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="relative will-change-transform"
      >
        {/* Main Arch Artwork */}
        <div
          className="arch-frame relative overflow-hidden border border-[#E2D8C7] bg-[#F2ECE1] p-2.5 shadow-[0_28px_70px_-24px_rgba(30,26,22,0.28),0_6px_18px_-6px_rgba(30,26,22,0.08)]"
          style={{ transform: 'translateZ(0px)' }}
        >
          <div className="arch-frame relative aspect-[4/4.6] overflow-hidden bg-[#EAE2D4]">
            <img
              src={MEDIA.heroCraft}
              alt="Handcrafted Indian terracotta amphora, folded ivory silk zari textile, and hammered brass lamp arranged on travertine stone plinths"
              className="h-full w-full object-cover object-center transition-transform duration-700"
            />
            {/* Soft warm vignette at bottom edge for depth */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#1E1A16]/28 via-[#1E1A16]/6 to-transparent"
            />
            {/* Subtle authentic craft stamp inside bottom-left of photo */}
            <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-[#FAF7F2]">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1E1A16]/62 px-3 py-1.5 text-[11px] font-medium backdrop-blur-md">
                <BadgeCheck className="h-3.5 w-3.5 text-[#DFB97E]" aria-hidden="true" />
                Studio Ready · Authentic Craft
              </span>
            </div>
          </div>
        </div>

        {/* Floating Depth Card 1 — AI Image Studio Badge (top-left) */}
        <motion.div
          style={{ x: cardTopX, y: cardTopY, transform: 'translateZ(42px)' }}
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -left-2 top-8 z-20 hidden rounded-2xl border border-[#E8E0D4] bg-[#FAF7F2]/95 px-4 py-3 shadow-[0_18px_40px_-16px_rgba(30,26,22,0.22)] backdrop-blur-md sm:-left-6 sm:block"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F7E6DE] text-[#B8502C]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold text-[#1E1A16]">AI Image Studio</p>
              <p className="text-[11px] text-[#7A6F62]">Daylight balanced · Clean backdrop</p>
            </div>
          </div>
        </motion.div>

        {/* Floating Depth Card 2 — Fair Price Signal (mid-left bottom) */}
        <motion.div
          style={{ x: cardBottomX, y: cardBottomY, transform: 'translateZ(36px)' }}
          animate={{ y: [0, 5, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
          className="absolute -left-1 bottom-2 z-20 rounded-2xl border border-[#C5D8D0] bg-white/95 px-3.5 py-2.5 shadow-[0_18px_40px_-16px_rgba(30,26,22,0.22)] backdrop-blur-md sm:-left-8 sm:bottom-10 sm:px-4 sm:py-3"
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E2ECE8] text-[#1F3B34]">
              <TrendingUp className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[11px] font-medium text-[#52493F]">Fair Value Guide</p>
              <p className="text-sm font-semibold tracking-[-0.02em] text-[#1E1A16]">
                ₹2,450 <span className="text-[11px] font-semibold text-[#1F3B34]">+38%</span>
              </p>
            </div>
          </div>
        </motion.div>

        {/* Floating Depth Card 3 — Live Multilingual Auto-Catalog Card (bottom-right) */}
        <motion.div
          style={{ x: cardBottomX, y: cardBottomY, transform: 'translateZ(52px)' }}
          className="absolute -right-1 -bottom-8 z-20 w-[225px] rounded-2xl border border-[#E8E0D4] bg-white/96 p-3.5 shadow-[0_22px_50px_-18px_rgba(30,26,22,0.26)] backdrop-blur-md sm:-right-8 sm:-bottom-4 sm:w-[258px] sm:p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#52493F]">
              <Globe className="h-3.5 w-3.5 text-[#B8502C]" aria-hidden="true" />
              Auto-Catalog
            </span>
            <div
              role="tablist"
              aria-label="Preview catalog language"
              className="flex items-center gap-0.5 rounded-full bg-[#F2ECE1] p-0.5"
            >
              {LANG_KEYS.map((key) => {
                const active = lang === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setLang(key)}
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold transition cursor-pointer ${
                      active
                        ? 'bg-[#1E1A16] text-white shadow-sm'
                        : 'text-[#52493F] hover:text-[#1E1A16]'
                    }`}
                  >
                    {MULTILINGUAL_SAMPLES[key].code}
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={lang}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.22 }}
              className="mt-2.5"
            >
              <p className="text-[13px] font-semibold leading-snug text-[#1E1A16]">
                {activeSample.title}
              </p>
              <p className="mt-0.5 line-clamp-1 text-[11px] text-[#7A6F62]">
                {activeSample.subtitle}
              </p>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
