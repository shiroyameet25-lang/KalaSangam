import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { FadeUp } from '../common/MotionPrimitives';

const VISUAL_FADE_STYLE = {
  WebkitMaskImage:
    'linear-gradient(to right, #000 0%, #000 72%, rgba(0, 0, 0, 0.82) 82%, rgba(0, 0, 0, 0.35) 94%, transparent 100%)',
  maskImage:
    'linear-gradient(to right, #000 0%, #000 72%, rgba(0, 0, 0, 0.82) 82%, rgba(0, 0, 0, 0.35) 94%, transparent 100%)',
};

/**
 * Shared split-screen editorial shell for KalaSangam's separate Artisan & Buyer
 * authentication flows. Each side carries its own imagery & tone while staying
 * unmistakably KalaSangam.
 */
export function AuthShell({
  variant = 'artisan',
  image,
  imageAlt,
  videoSrc,
  videoPoster,
  visualImages = [],
  panelEyebrow,
  panelHeadline,
  panelCopy,
  panelFooterNote,
  children,
}) {
  const isArtisan = variant === 'artisan';
  const prefersReducedMotion = useReducedMotion();
  const [isDesktopViewport, setIsDesktopViewport] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 1024px)');
    const updateViewport = () => setIsDesktopViewport(mediaQuery.matches);
    updateViewport();
    mediaQuery.addEventListener('change', updateViewport);
    return () => mediaQuery.removeEventListener('change', updateViewport);
  }, []);

  useEffect(() => {
    setVideoReady(false);
    setVideoFailed(false);
  }, [videoSrc]);

  const canPlayVideo = Boolean(
    videoSrc && isDesktopViewport && !prefersReducedMotion && !videoFailed
  );

  return (
    <div
      className={`min-h-screen w-full ${
        isArtisan ? 'bg-[#FAF6F0]' : 'bg-[#FAF7F2]'
      } text-[#1E1A16]`}
    >
      <div className="grid min-h-screen lg:grid-cols-12">
        {/* Visual Editorial Panel */}
        <div
          className="relative hidden overflow-hidden bg-[#F8F1E8] lg:col-span-5 lg:flex lg:flex-col lg:justify-between xl:col-span-6"
        >
          <div className="absolute inset-0" style={VISUAL_FADE_STYLE}>
            <img
              src={image}
              alt={imageAlt}
              className="absolute inset-0 h-full w-full object-cover"
            />
            {canPlayVideo && (
              <video
                src={videoSrc}
                poster={videoPoster || image}
                autoPlay
                muted
                loop
                playsInline
                controls={false}
                preload="metadata"
                aria-hidden="true"
                tabIndex={-1}
                onCanPlay={() => setVideoReady(true)}
                onError={() => setVideoFailed(true)}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                  videoReady ? 'opacity-100' : 'opacity-0'
                }`}
              />
            )}
            {visualImages.length > 0 && isDesktopViewport && !prefersReducedMotion && (
              <div className="ks-buyer-product-visuals" aria-hidden="true">
                {visualImages.map((src, index) => (
                  <div className="ks-buyer-product-visual" key={src} style={{ '--visual-index': index }}>
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  </div>
                ))}
              </div>
            )}
            <div
              aria-hidden="true"
              className={`absolute inset-0 ${
                isArtisan
                  ? 'bg-gradient-to-t from-[#17110D]/92 via-[#17110D]/52 to-[#17110D]/38'
                  : 'bg-gradient-to-t from-[#14231F]/90 via-[#14231F]/44 to-[#14231F]/30'
              }`}
            />
          </div>

          <div className="relative z-10 p-10 xl:p-12">
            <BrandLogo inverted />
          </div>

          <div className="relative z-10 max-w-lg p-10 xl:p-12">
            <p
              className={`text-[11px] font-semibold uppercase tracking-[0.22em] ${
                isArtisan ? 'text-[#EED1A8]' : 'text-[#BDD9CE]'
              }`}
            >
              {panelEyebrow}
            </p>
            <h2 className="mt-4 font-display text-3xl font-medium leading-[1.15] tracking-[-0.025em] text-[#FAF7F2] xl:text-[40px]">
              {panelHeadline}
            </h2>
            <p className="mt-4 text-[15px] leading-[1.7] text-[#FAF7F2]/80">
              {panelCopy}
            </p>
            {panelFooterNote && (
              <p className="mt-8 border-t border-white/15 pt-4 text-xs text-[#FAF7F2]/65">
                {panelFooterNote}
              </p>
            )}
          </div>
        </div>

        {/* Form Side */}
        <div className="flex flex-col bg-[linear-gradient(115deg,#F8F1E8_0%,#FCFAF6_40%,#FAF7F2_100%)] px-5 py-6 sm:px-10 lg:col-span-7 lg:px-14 lg:py-10 xl:col-span-6">
          <div className="flex items-center justify-between gap-4">
            <div className="lg:hidden">
              <BrandLogo size="sm" />
            </div>
            <Link
              to="/"
              className="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold text-[#52493F] transition hover:text-[#1E1A16]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Home</span>
            </Link>
          </div>

          <div className="flex flex-1 items-center justify-center py-10">
            <FadeUp className="w-full max-w-[440px]">{children}</FadeUp>
          </div>
        </div>
      </div>
    </div>
  );
}
