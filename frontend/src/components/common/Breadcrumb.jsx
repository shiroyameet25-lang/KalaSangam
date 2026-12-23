import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { Button } from '../ui/Button';

/**
 * Unified Breadcrumb + Back button bar used across workspace pages.
 */
export function Breadcrumb({ items = [], backTo, backLabel }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <nav
        aria-label="Breadcrumb"
        className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs font-medium text-[#7A6F62] sm:text-[13px]"
      >
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <Fragment key={`${item.label}-${idx}`}>
              {idx > 0 && (
                <ChevronRight
                  className="h-3.5 w-3.5 shrink-0 text-[#A79B8A]"
                  aria-hidden="true"
                />
              )}
              {isLast || !item.to ? (
                <span className="truncate font-semibold text-[#1E1A16]">
                  {item.label}
                </span>
              ) : (
                <Link to={item.to} className="transition hover:text-[#1E1A16]">
                  {item.label}
                </Link>
              )}
            </Fragment>
          );
        })}
      </nav>

      {backTo && (
        <Button to={backTo} variant="ghost" size="sm" leftIcon={ArrowLeft}>
          {backLabel || 'Back'}
        </Button>
      )}
    </div>
  );
}
