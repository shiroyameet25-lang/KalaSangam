import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ProductCard } from '../marketplace/ProductCard';
import { RELATED_OPPORTUNITIES } from '../../data/dummyData';
import { StaggerGroup, StaggerItem } from '../common/MotionPrimitives';

/**
 * Reuses the existing Marketplace ProductCard (no duplicated design)
 * plus compact related market opportunity cards.
 */
export function RelatedProducts({ products, favorites, onToggleFavorite }) {
  return (
    <div className="space-y-10">
      {/* You May Also Like */}
      <section aria-labelledby="related-products-heading" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B8502C]">
              Explore More
            </p>
            <h2
              id="related-products-heading"
              className="mt-1 font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16] sm:text-[28px]"
            >
              You May Also Like
            </h2>
          </div>

          <Link
            to="/marketplace"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B8502C] hover:text-[#963E1F]"
          >
            <span>Browse All</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <StaggerGroup stagger={0.07} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((item) => (
            <StaggerItem key={item.id} className="h-full">
              <ProductCard
                product={item}
                isFavorite={favorites.includes(item.slug) || favorites.includes(item.id)}
                onToggleFavorite={onToggleFavorite}
              />
            </StaggerItem>
          ))}
        </StaggerGroup>
      </section>

      {/* Related Market Opportunities */}
      <section aria-labelledby="related-opps-heading" className="space-y-4">
        <h3
          id="related-opps-heading"
          className="font-display text-xl font-medium text-[#1E1A16] sm:text-2xl"
        >
          Related Market Opportunities
        </h3>

        <div className="grid gap-4 md:grid-cols-3">
          {RELATED_OPPORTUNITIES.map((opp) => (
            <article
              key={opp.id}
              className="flex flex-col rounded-[22px] border border-[#E8E0D4] bg-white p-5 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04)] transition hover:-translate-y-0.5 hover:border-[#D7CCB9]"
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-display text-lg font-medium text-[#1E1A16]">
                  {opp.title}
                </h4>
                <span className="rounded-full bg-[#E2ECE8] px-2.5 py-0.5 text-[10px] font-semibold text-[#1F3B34]">
                  {opp.interest}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#52493F]">
                {opp.description}
              </p>
              <div className="mt-auto pt-4">
                <Link
                  to="/marketplace"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#B8502C] hover:underline"
                >
                  <span>Explore Opportunity</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
