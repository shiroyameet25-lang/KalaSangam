import { ArrowRight, Award, MapPin, Package } from 'lucide-react';
import { Button } from '../ui/Button';
import { cn } from '../../utils/cn';

export function ArtisanCard({ artisan, experienceYears }) {
  return (
    <section
      aria-labelledby="artisan-card-heading"
      className="flex h-full flex-col rounded-[24px] border border-[#E8E0D4] bg-white p-6 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_14px_34px_-22px_rgba(30,26,22,0.12)]"
    >
      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B8502C]">
        Meet the Maker
      </p>

      <div className="mt-4 flex items-center gap-4">
        <span
          className={cn(
            'flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 border-white font-display text-xl font-medium shadow-[0_10px_24px_-10px_rgba(30,26,22,0.3)]',
            artisan.accent
          )}
        >
          {artisan.initials}
        </span>

        <div className="min-w-0">
          <h3
            id="artisan-card-heading"
            className="truncate font-display text-2xl font-medium text-[#1E1A16]"
          >
            {artisan.name}
          </h3>
          <p className="truncate text-xs font-semibold text-[#B8502C]">
            {artisan.craft}
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-2.5 border-t border-[#F2ECE1] pt-4 text-sm text-[#52493F]">
        <p className="flex items-center gap-2.5">
          <MapPin className="h-4 w-4 shrink-0 text-[#1F3B34]" aria-hidden="true" />
          <span>{artisan.location}</span>
        </p>
        <p className="flex items-center gap-2.5">
          <Award className="h-4 w-4 shrink-0 text-[#A67B3E]" aria-hidden="true" />
          <span>{experienceYears} experience</span>
        </p>
        <p className="flex items-center gap-2.5">
          <Package className="h-4 w-4 shrink-0 text-[#B8502C]" aria-hidden="true" />
          <span>{artisan.productsCount} products catalogued</span>
        </p>
      </div>

      <div className="mt-auto pt-6">
        <Button
          to={`/artisan/${artisan.slug}`}
          variant="outline"
          size="md"
          rightIcon={ArrowRight}
          className="w-full justify-between px-5"
        >
          View Artisan Profile
        </Button>
      </div>
    </section>
  );
}
