import { Link } from 'react-router-dom';
import { Check, MapPin, Package, Plus } from 'lucide-react';
import { useCatalog } from '../../context/CatalogContext';
import { FadeUp } from '../common/MotionPrimitives';
import { cn } from '../../utils/cn';

export function FollowedArtisans({ followedIds, onToggleFollow }) {
  const { artisans: allArtisans, products } = useCatalog();
  const artisans = allArtisans.slice(0, 4);

  return (
    <FadeUp className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B8502C]">
            Makers Circle
          </p>
          <h2 className="mt-1 font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16] sm:text-[28px]">
            Artisans You Follow
          </h2>
        </div>
        <span className="text-xs font-medium text-[#7A6F62]">
          {followedIds.length} following
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {artisans.map((artisan) => {
          const isFollowing = followedIds.includes(artisan.slug);
          const productCount = products.filter((p) => p.artisanSlug === artisan.slug).length;

          return (
            <article
              key={artisan.dbId || artisan.id}
              className="group flex flex-col rounded-[22px] border border-[#E8E0D4] bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#D7CCB9]"
            >
              <Link to={`/artisan/${artisan.slug}`} className="flex items-center gap-3.5">
                <span
                  className={cn(
                    'flex h-12 w-12 shrink-0 items-center justify-center rounded-full font-display text-sm font-medium',
                    artisan.accent
                  )}
                >
                  {artisan.initials}
                </span>
                <div className="min-w-0">
                  <h3 className="truncate font-display text-lg font-medium text-[#1E1A16] group-hover:text-[#963E1F]">
                    {artisan.name}
                  </h3>
                  <p className="truncate text-[11.5px] font-semibold text-[#B8502C]">
                    {artisan.craft}
                  </p>
                </div>
              </Link>

              <div className="mt-4 space-y-1.5 border-t border-[#F2ECE1] pt-3.5 text-xs text-[#52493F]">
                <p className="flex items-center gap-1.5 truncate">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#1F3B34]" aria-hidden="true" />
                  <span>{artisan.location}</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <Package className="h-3.5 w-3.5 shrink-0 text-[#7D5B26]" aria-hidden="true" />
                  <span>
                    {productCount} product{productCount === 1 ? '' : 's'}
                  </span>
                </p>
              </div>

              <div className="mt-auto flex items-center gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => onToggleFollow(artisan.slug)}
                  aria-pressed={isFollowing}
                  className={cn(
                    'inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-full border text-xs font-semibold transition cursor-pointer',
                    isFollowing
                      ? 'border-[#C5D8D0] bg-[#E2ECE8] text-[#1F3B34] hover:bg-[#d5e4de]'
                      : 'border-[#DFD5C5] bg-white text-[#52493F] hover:border-[#1E1A16]'
                  )}
                >
                  {isFollowing ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Following</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Follow</span>
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </FadeUp>
  );
}
