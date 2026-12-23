import { BadgeCheck } from 'lucide-react';
import { cn } from '../../utils/cn';

/**
 * Dignified artisan avatar frame with subtle demo verified emblem.
 */
export function ArtisanAvatar({ initials, name, accent, size = 'lg' }) {
  const sizes = {
    md: 'h-16 w-16 text-xl rounded-2xl',
    lg: 'h-24 w-24 text-3xl rounded-[26px] sm:h-28 sm:w-28 sm:text-4xl',
  }[size];

  return (
    <div className="relative inline-flex shrink-0">
      <div
        aria-label={`${name} avatar`}
        className={cn(
          'flex items-center justify-center border-[3px] border-white font-display font-medium shadow-[0_18px_40px_-14px_rgba(30,26,22,0.32)]',
          sizes,
          accent || 'bg-[#1F3B34] text-[#FAF7F2]'
        )}
      >
        {initials}
      </div>
      <span
        title="Verified Artisan (Demo UI)"
        className="absolute -bottom-1.5 -right-1.5 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[#1F3B34] text-[#DFB97E] shadow-md"
      >
        <BadgeCheck className="h-4 w-4" aria-hidden="true" />
      </span>
    </div>
  );
}
