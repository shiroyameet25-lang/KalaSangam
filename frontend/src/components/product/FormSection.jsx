import { cn } from '../../utils/cn';

/**
 * Reusable elevated editorial card section for product creation forms.
 */
export function FormSection({ id, eyebrow, title, description, action, className, children }) {
  return (
    <section
      id={id}
      className={cn(
        'scroll-mt-24 rounded-[24px] border border-[#E8E0D4] bg-white p-5 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_16px_38px_-24px_rgba(30,26,22,0.12)] sm:p-7',
        className
      )}
    >
      {(title || eyebrow || action) && (
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-[#F2ECE1] pb-5">
          <div>
            {eyebrow && (
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B8502C]">
                {eyebrow}
              </p>
            )}
            {title && (
              <h2 className="mt-1 font-display text-[22px] font-medium leading-snug tracking-[-0.02em] text-[#1E1A16] sm:text-2xl">
                {title}
              </h2>
            )}
            {description && (
              <p className="mt-1 text-[14px] leading-relaxed text-[#7A6F62]">{description}</p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      {children}
    </section>
  );
}
