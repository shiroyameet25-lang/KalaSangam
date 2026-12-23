import { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';

const variants = {
  primary:
    'bg-[#B8502C] text-white shadow-[0_6px_20px_-6px_rgba(184,80,44,0.5)] hover:bg-[#963E1F] hover:shadow-[0_10px_24px_-6px_rgba(184,80,44,0.55)] active:translate-y-[1px]',
  secondary:
    'bg-[#1F3B34] text-white shadow-[0_6px_20px_-6px_rgba(31,59,52,0.4)] hover:bg-[#162B26] active:translate-y-[1px]',
  outline:
    'bg-white/80 text-[#1E1A16] border border-[#D7CCB9] hover:border-[#1E1A16]/40 hover:bg-white shadow-[0_2px_8px_-4px_rgba(30,26,22,0.08)] active:translate-y-[1px]',
  ghost:
    'bg-transparent text-[#52493F] hover:text-[#1E1A16] hover:bg-[#F2ECE1]/80',
  danger:
    'bg-[#A4322B] text-white shadow-[0_6px_20px_-6px_rgba(164,50,43,0.45)] hover:bg-[#872620] active:translate-y-[1px]',
  ivory:
    'bg-[#FAF7F2] text-[#1E1A16] hover:bg-white shadow-[0_8px_24px_-8px_rgba(0,0,0,0.3)] active:translate-y-[1px]',
  'ghost-light':
    'bg-transparent text-[#FAF7F2]/90 border border-[#FAF7F2]/25 hover:bg-[#FAF7F2]/10 hover:text-white',
};

const sizes = {
  sm: 'min-h-[40px] px-4 text-sm rounded-full gap-1.5',
  md: 'min-h-[46px] px-6 text-[15px] rounded-full gap-2',
  lg: 'min-h-[52px] px-7 text-[15px] sm:text-base rounded-full gap-2.5',
};

/**
 * Reusable accessible button / link component with warm tactile states.
 */
export const Button = forwardRef(function Button(
  {
    as,
    to,
    href,
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    className,
    children,
    leftIcon: LeftIcon,
    rightIcon: RightIcon,
    ...props
  },
  ref
) {
  const isDisabled = disabled || loading;
  const classes = cn(
    'inline-flex items-center justify-center font-medium tracking-[-0.01em] transition-all duration-200 ease-out cursor-pointer select-none whitespace-nowrap disabled:opacity-50 disabled:pointer-events-none',
    variants[variant] || variants.primary,
    sizes[size] || sizes.md,
    className
  );

  const content = (
    <>
      {loading ? (
        <Loader2 className="h-[18px] w-[18px] shrink-0 animate-spin" aria-hidden="true" />
      ) : (
        LeftIcon && <LeftIcon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
      )}
      <span>{children}</span>
      {!loading && RightIcon && (
        <RightIcon
          className="h-[18px] w-[18px] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      )}
    </>
  );

  if (to) {
    return (
      <Link ref={ref} to={to} className={cn('group', classes)} aria-busy={loading || undefined} {...props}>
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a ref={ref} href={href} className={cn('group', classes)} aria-busy={loading || undefined} {...props}>
        {content}
      </a>
    );
  }

  const Component = as || 'button';
  return (
    <Component
      ref={ref}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={cn('group', classes)}
      {...props}
    >
      {content}
    </Component>
  );
});
