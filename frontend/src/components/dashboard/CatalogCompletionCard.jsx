import { useMemo, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { ArrowRight, CheckCircle2, Circle } from 'lucide-react';
import { Button } from '../ui/Button';
import { EDITORIAL_EASE } from '../common/MotionPrimitives';
import { cn } from '../../utils/cn';

export function CatalogCompletionCard({ checklist = [], percentage = 0, nextAction = null }) {
  const barRef = useRef(null);
  const inView = useInView(barRef, { once: true, amount: 0.4 });

  const doneCount = useMemo(() => checklist.filter((i) => i.done).length, [checklist]);
  const totalCount = checklist.length || 4;
  const label =
    percentage >= 100
      ? 'Storefront Ready'
      : percentage >= 50
        ? 'Making Great Progress'
        : 'Set Up Your Craft Store';
  const subtitle =
    percentage >= 100
      ? 'Your business profile and live listings are ready for buyers.'
      : 'Complete these steps to help B2C & B2B buyers discover your work.';
  const cta = nextAction || { label: 'Add a Product', to: '/add-product' };

  return (
    <section
      ref={barRef}
      aria-label="Product catalog completion"
      className="flex h-full flex-col rounded-[24px] border border-[#E8E0D4] bg-white p-6 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_16px_38px_-22px_rgba(30,26,22,0.12)] sm:p-7"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B8502C]">
            Readiness Check
          </p>
          <h3 className="mt-1.5 font-display text-[22px] font-medium leading-snug tracking-[-0.02em] text-[#1E1A16]">
            {label}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[#7A6F62]">{subtitle}</p>
        </div>

        <span className="shrink-0 rounded-2xl border border-[#EBCAB9] bg-[#F7E6DE] px-3.5 py-2 font-display text-2xl font-medium tracking-[-0.03em] text-[#963E1F]">
          {percentage}%
        </span>
      </div>

      {/* Animated Progress Bar */}
      <div className="mt-6">
        <div
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Product catalog completion percentage"
          className="h-3 w-full overflow-hidden rounded-full bg-[#F2ECE1]"
        >
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: inView ? `${percentage}%` : 0 }}
            transition={{ duration: 1.05, delay: 0.15, ease: EDITORIAL_EASE }}
            className="h-full rounded-full bg-gradient-to-r from-[#B8502C] via-[#C96B3B] to-[#B88B4A]"
          />
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px] font-medium text-[#7A6F62]">
          <span>
            {doneCount} of {totalCount} steps complete
          </span>
          <span className="text-[#1F3B34]">{percentage >= 100 ? 'Live' : 'In progress'}</span>
        </div>
      </div>

      {/* Checklist */}
      <ul className="mt-6 space-y-2.5">
        {checklist.map((item) => (
          <li
            key={item.id}
            className={cn(
              'flex items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-[14px] transition-colors',
              item.done
                ? 'border-[#E8EFEA] bg-[#F4F8F6] text-[#1E1A16]'
                : 'border-[#EBDAC0] bg-[#FCF7EE] text-[#52493F]'
            )}
          >
            {item.done ? (
              <CheckCircle2
                className="h-[18px] w-[18px] shrink-0 text-[#1F3B34]"
                aria-hidden="true"
              />
            ) : (
              <Circle
                className="h-[18px] w-[18px] shrink-0 text-[#B88B4A]"
                aria-hidden="true"
              />
            )}
            <span className={cn(item.done ? 'font-medium' : 'font-semibold text-[#7D5B26]')}>
              {item.label}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-auto pt-6">
        <Button
          to={cta.to}
          variant="secondary"
          size="md"
          rightIcon={ArrowRight}
          className="w-full justify-between px-5"
        >
          {cta.label}
        </Button>
      </div>
    </section>
  );
}
