import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, BadgeCheck, ChevronRight, MapPin } from 'lucide-react';
import { ArtisanAvatar } from './ArtisanAvatar';
import { ProfileActions } from './ProfileActions';
import { Button } from '../ui/Button';
import { EDITORIAL_EASE, FadeUp } from '../common/MotionPrimitives';

/**
 * Clean Breadcrumb + wide 3-column Artisan Profile Hero card.
 */
export function ArtisanProfileHeader({ artisan, onContact, onViewProducts }) {
  return (
    <div className="space-y-5">
      {/* Breadcrumb + Back */}
      <FadeUp className="flex flex-wrap items-center justify-between gap-3">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs font-medium text-[#7A6F62] sm:text-[13px]"
        >
          <Link to="/marketplace" className="transition hover:text-[#1E1A16]">
            Marketplace
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-[#A79B8A]" aria-hidden="true" />
          <span className="font-semibold text-[#1E1A16]">Artisan Profile</span>
        </nav>

        <Button to="/marketplace" variant="ghost" size="sm" leftIcon={ArrowLeft}>
          Back to Marketplace
        </Button>
      </FadeUp>

      {/* Wide Profile Hero */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
        className="jaali-pattern relative overflow-hidden rounded-[28px] border border-[#E5D8C5] bg-gradient-to-br from-[#FFFFFF] via-[#FBF6EE] to-[#F2E6D4] p-6 shadow-[0_2px_12px_-2px_rgba(30,26,22,0.04),0_22px_54px_-26px_rgba(30,26,22,0.16)] sm:p-8 lg:p-10"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-[#B8502C]/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 left-8 h-56 w-56 rounded-full bg-[#1F3B34]/10 blur-3xl"
        />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          {/* LEFT + CENTER */}
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.08, ease: EDITORIAL_EASE }}
            >
              <ArtisanAvatar
                initials={artisan.initials}
                name={artisan.name}
                accent={artisan.accent}
              />
            </motion.div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C5D8D0] bg-[#E2ECE8] px-3 py-1 text-[11px] font-semibold text-[#1F3B34]">
                  <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Verified Artisan
                </span>
                <span className="rounded-full bg-[#F2ECE1] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#7A6F62]">
                  Demo UI
                </span>
              </div>

              <h1 className="mt-3 font-display text-3xl font-medium leading-[1.12] tracking-[-0.025em] text-[#1E1A16] sm:text-[40px]">
                {artisan.name}
              </h1>

              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-[#52493F]">
                <span className="font-semibold text-[#B8502C]">{artisan.craft}</span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-[#1F3B34]" aria-hidden="true" />
                  {artisan.location}
                </span>
              </div>

              <p className="mt-3 max-w-xl text-[15px] leading-[1.68] text-[#52493F]">
                {artisan.intro}
              </p>
            </div>
          </div>

          {/* RIGHT: Profile Actions */}
          <div className="shrink-0">
            <ProfileActions
              artisanName={artisan.name}
              onContact={onContact}
              onViewProducts={onViewProducts}
            />
          </div>
        </div>
      </motion.section>
    </div>
  );
}
