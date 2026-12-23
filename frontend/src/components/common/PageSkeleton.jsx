import { Skeleton } from '../ui/Skeleton';

/**
 * Instant, lightweight KalaSangam route-loading fallback.
 * Shown only while a lazy page chunk finishes downloading — never a blank white screen.
 */
export function PageSkeleton() {
  return (
    <div
      className="min-h-screen bg-[#FAF7F2] px-5 py-8 sm:px-8"
      aria-busy="true"
      aria-label="Loading page"
    >
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#B8502C]" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
              Loading KalaSangam…
            </span>
          </div>
          <Skeleton className="h-9 w-28 rounded-full" />
        </div>
        <Skeleton className="h-36 w-full rounded-[26px]" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="aspect-[4/3.6] rounded-[22px]" />
          <Skeleton className="aspect-[4/3.6] rounded-[22px]" />
          <Skeleton className="aspect-[4/3.6] rounded-[22px]" />
          <Skeleton className="aspect-[4/3.6] rounded-[22px]" />
        </div>
      </div>
    </div>
  );
}
