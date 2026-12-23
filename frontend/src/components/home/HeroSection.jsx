import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import { HeroOverlay } from './HeroOverlay';
import { HeroContent } from './HeroContent';
import { useLanguage } from '../../hooks/useLanguage';
import { EDITORIAL_EASE } from '../common/MotionPrimitives';
import { HERO_VIDEO_CONFIG } from '../../config/mediaConfig';

/**
 * Unified KalaSangam hero canvas with instant, layout-shift-free initial load:
 * - Warm espresso placeholder & preloaded poster render on frame 0 (no blank/white flash, no spinner)
 * - Hero headline & CTAs appear immediately while the video buffers
 * - Real handloom video smoothly fades in (opacity 0 → 1) once playable
 * - Feathered top & bottom alpha masks blend seamlessly into #FAF7F2 below
 */
export function HeroSection({ clusters }) {
  const videoRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const { t } = useLanguage();
  const [videoReady, setVideoReady] = useState(false);
  const [videoError, setVideoError] = useState(false);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;

    // If the browser already has cached frames on mount, reveal right away
    if (vid.readyState >= 2) {
      setVideoReady(true);
    }

    if (prefersReducedMotion) return;
    const playPromise = vid.play?.();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Muted autoplay resumes smoothly once buffered
      });
    }
  }, [prefersReducedMotion]);

  const handleScrollDown = () => {
    const target =
      document.getElementById('artisan-reality') ||
      document.getElementById('craft-clusters') ||
      document.getElementById('features');
    target?.scrollIntoView({ behavior: 'smooth' });
  };

  // Both top and bottom feather cleanly to transparent so the media emerges
  // gently below the brand strip and dissolves organically into #FAF7F2.
  const mediaAlphaMask =
    'linear-gradient(to bottom, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.42) 6%, rgba(0, 0, 0, 0.88) 13%, #000000 20%, #000000 60%, rgba(0, 0, 0, 0.78) 72%, rgba(0, 0, 0, 0.42) 84%, rgba(0, 0, 0, 0.12) 93%, rgba(0, 0, 0, 0) 100%)';

  const mediaMaskStyle = {
    WebkitMaskImage: mediaAlphaMask,
    maskImage: mediaAlphaMask,
  };

  return (
    <div
      className="relative -mt-[76px] w-full overflow-x-clip"
      style={{
        background:
          'linear-gradient(to bottom, #140F0B 0%, #140F0B 18%, #1F1711 48%, #4F3F31 68%, #B4A28E 84%, #EDE4D8 93%, #FAF7F2 100%)',
      }}
    >
      {/* Layer 0a: Immediate preloaded warm poster fallback (zero layout shift, zero white flash) */}
      <img
        src={HERO_VIDEO_CONFIG.poster}
        alt={HERO_VIDEO_CONFIG.posterAlt}
        fetchPriority="high"
        loading="eager"
        decoding="async"
        style={mediaMaskStyle}
        className="pointer-events-none absolute inset-x-0 top-[56px] z-0 h-[calc(100%-56px)] w-full object-cover object-center sm:top-[68px] sm:h-[calc(100%-68px)] lg:object-[72%_45%]"
      />

      {/* Layer 0b: Real handloom video fading smoothly in over the poster once ready */}
      {!videoError && (
        <video
          ref={videoRef}
          src={HERO_VIDEO_CONFIG.src}
          poster={HERO_VIDEO_CONFIG.poster}
          autoPlay={!prefersReducedMotion}
          muted
          loop
          playsInline
          preload="metadata"
          onLoadedData={() => setVideoReady(true)}
          onCanPlay={() => setVideoReady(true)}
          onError={() => setVideoError(true)}
          style={{
            ...mediaMaskStyle,
            filter: 'brightness(0.98) contrast(1.05) saturate(1.1)',
          }}
          className={`pointer-events-none absolute inset-x-0 top-[56px] z-[1] h-[calc(100%-56px)] w-full -scale-x-100 object-cover object-center transition-opacity duration-1000 ease-out sm:top-[68px] sm:h-[calc(100%-68px)] lg:object-[24%_52%] ${
            videoReady ? 'opacity-100' : 'opacity-0'
          }`}
          aria-label={HERO_VIDEO_CONFIG.posterAlt}
        />
      )}

      {/* Non-blocking subtle notice only if the MP4 fails to load */}
      {videoError && (
        <span
          role="status"
          className="absolute bottom-28 right-5 z-20 inline-flex items-center gap-1.5 rounded-full border border-[#DFB97E]/30 bg-[#1A1410]/80 px-3 py-1 text-[11px] text-[#EED1A8] backdrop-blur-sm"
        >
          <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
          Showing fallback image (video unavailable)
        </span>
      )}

      {/* Non-masked sibling readability scrim + long warm-to-ivory bottom dissolve */}
      <HeroOverlay />

      {/* Top breathing room + subtle editorial KalaSangam brand strip above the video */}
      <div className="relative z-10 mx-auto max-w-7xl px-5 pt-[92px] sm:px-8 sm:pt-[102px]">
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
          className="flex items-center justify-center gap-3 sm:gap-5"
        >
          <span
            aria-hidden="true"
            className="h-px w-7 shrink-0 bg-gradient-to-r from-transparent to-[#DFB97E]/60 sm:w-16"
          />
          <p className="text-center text-[9.5px] font-medium uppercase tracking-[0.18em] text-[#E6CCA0]/90 sm:text-[11px] sm:tracking-[0.26em]">
            {t('hero.brandStrip')}
          </p>
          <span
            aria-hidden="true"
            className="h-px w-7 shrink-0 bg-gradient-to-l from-transparent to-[#DFB97E]/60 sm:w-16"
          />
        </motion.div>
      </div>

      {/* Main hero content — visible immediately even while video buffers */}
      <section
        aria-label="Hero"
        className="relative z-10 flex min-h-[calc(100svh-124px)] w-full flex-col justify-center pb-14 pt-8 sm:min-h-[calc(100svh-138px)] sm:pb-16 sm:pt-12"
      >
        <HeroContent onScrollDown={handleScrollDown} />
      </section>

      {/* Craft cluster ribbon emerging smoothly in the lower warm dissolve */}
      <section
        id="craft-clusters"
        aria-label="Inspired by traditional Indian craft clusters"
        className="relative z-10 px-5 pb-12 pt-16 sm:px-8 sm:pb-16 sm:pt-24"
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-3 text-center">
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8E3F22]">
            {t('hero.designedFor')}
          </span>
          {clusters.map((cluster, index) => (
            <span key={cluster} className="inline-flex items-center gap-8">
              <span className="font-display text-[15px] font-medium text-[#2A221B] sm:text-[17px]">
                {cluster}
              </span>
              {index < clusters.length - 1 && (
                <span
                  aria-hidden="true"
                  className="hidden h-1 w-1 rotate-45 bg-[#9C6F36]/70 sm:inline-block"
                />
              )}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
