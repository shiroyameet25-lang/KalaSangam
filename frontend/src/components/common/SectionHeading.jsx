import { cn } from '../../utils/cn';
import { FadeUp } from './MotionPrimitives';

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
  inverted = false,
  className,
}) {
  const isCentered = align === 'center';

  return (
    <FadeUp
      className={cn(
        isCentered ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl text-left',
        className
      )}
    >
      {eyebrow && (
        <div
          className={cn(
            'mb-4 inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.18em]',
            inverted ? 'text-[#DFB97E]' : 'text-[#B8502C]'
          )}
        >
          <span
            className={cn(
              'h-px w-6',
              inverted ? 'bg-[#DFB97E]/70' : 'bg-[#B8502C]/60'
            )}
            aria-hidden="true"
          />
          <span>{eyebrow}</span>
          {isCentered && (
            <span
              className={cn(
                'h-px w-6',
                inverted ? 'bg-[#DFB97E]/70' : 'bg-[#B8502C]/60'
              )}
              aria-hidden="true"
            />
          )}
        </div>
      )}
      <h2
        className={cn(
          'font-display text-3xl font-medium leading-[1.12] tracking-[-0.025em] sm:text-4xl lg:text-[46px]',
          inverted ? 'text-[#FAF7F2]' : 'text-[#1E1A16]'
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            'mt-4 text-base leading-[1.7] sm:text-[17px]',
            inverted ? 'text-[#FAF7F2]/72' : 'text-[#52493F]'
          )}
        >
          {description}
        </p>
      )}
    </FadeUp>
  );
}
