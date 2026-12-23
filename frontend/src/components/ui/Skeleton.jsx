import { cn } from '../../utils/cn';

/**
 * Elegant warm-toned loading skeleton for future API/AI states.
 */
export function Skeleton({ className }) {
  return <div className={cn('skeleton-warm rounded-xl', className)} aria-hidden="true" />;
}
