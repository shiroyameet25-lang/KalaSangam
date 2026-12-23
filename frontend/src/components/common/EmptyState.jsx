import { SearchX } from 'lucide-react';
import { Button } from '../ui/Button';

/**
 * Shared warm empty state for zero search results, missing products, or missing artisans.
 */
export function EmptyState({
  icon: Icon = SearchX,
  title = 'Nothing found',
  description = 'Try adjusting your search or return to explore more crafts.',
  actionLabel,
  actionTo,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[26px] border border-dashed border-[#D7CCB9] bg-white/85 px-6 py-16 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E8E0D4] bg-[#FAF7F2] text-[#B8502C]">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </span>
      <h3 className="mt-5 font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16]">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#7A6F62]">
        {description}
      </p>
      {actionLabel && (actionTo || onAction) && (
        <div className="mt-6">
          <Button
            type={actionTo ? undefined : 'button'}
            to={actionTo}
            onClick={onAction}
            variant="primary"
            size="md"
          >
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
