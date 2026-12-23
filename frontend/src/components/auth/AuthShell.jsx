import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { FadeUp } from '../common/MotionPrimitives';

/**
 * Shared split-screen editorial shell for KalaSangam's separate Artisan & Buyer
 * authentication flows. Each side carries its own imagery & tone while staying
 * unmistakably KalaSangam.
 */
export function AuthShell({
  variant = 'artisan',
  image,
  imageAlt,
  panelEyebrow,
  panelHeadline,
  panelCopy,
  panelFooterNote,
  children,
}) {
  const isArtisan = variant === 'artisan';

  return (
    <div
      className={`min-h-screen w-full ${
        isArtisan ? 'bg-[#FAF6F0]' : 'bg-[#FAF7F2]'
      } text-[#1E1A16]`}
    >
      <div className="grid min-h-screen lg:grid-cols-12">
        {/* Visual Editorial Panel */}
        <div
          className={`relative hidden overflow-hidden lg:col-span-5 lg:flex lg:flex-col lg:justify-between xl:col-span-6 ${
            isArtisan ? 'bg-[#1D1611]' : 'bg-[#1B2C27]'
          }`}
        >
          <img
            src={image}
            alt={imageAlt}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className={`absolute inset-0 ${
              isArtisan
                ? 'bg-gradient-to-t from-[#17110D]/92 via-[#17110D]/52 to-[#17110D]/38'
                : 'bg-gradient-to-t from-[#14231F]/90 via-[#14231F]/44 to-[#14231F]/30'
            }`}
          />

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
        <div className="flex flex-col px-5 py-6 sm:px-10 lg:col-span-7 lg:px-14 lg:py-10 xl:col-span-6">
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
