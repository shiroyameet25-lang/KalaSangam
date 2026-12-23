import { Link } from 'react-router-dom';
import { cn } from '../../utils/cn';

/**
 * KalaSangam brand mark: an understated Indian arch framing a quiet horizon bridge.
 */
export function BrandLogo({ inverted = false, size = 'md', className, asLink = true, to = '/' }) {
  const sizes = {
    sm: { box: 'h-9 w-9', text: 'text-lg', sub: 'text-[10px]' },
    md: { box: 'h-10 w-10', text: 'text-[21px]', sub: 'text-[10px]' },
    lg: { box: 'h-11 w-11', text: 'text-2xl', sub: 'text-[11px]' },
  }[size];

  const inner = (
    <span className={cn('inline-flex items-center gap-3 select-none', className)}>
      <span
        className={cn(
          'relative flex items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-[1.03]',
          inverted ? 'bg-[#FAF7F2]/10 ring-1 ring-[#FAF7F2]/20' : 'bg-[#1E1A16] shadow-[0_6px_16px_-6px_rgba(30,26,22,0.45)]',
          sizes.box
        )}
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" fill="none" className="h-6 w-6">
          {/* Outer jharokha arch */}
          <path
            d="M7 25V14.5C7 9.5 11.2 6.8 16 4.8C20.8 6.8 25 9.5 25 14.5V25"
            stroke="#FAF7F2"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Bridge / Setu curve */}
          <path
            d="M6.5 22.5C10.5 17.5 21.5 17.5 25.5 22.5"
            stroke="#B88B4A"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Terracotta kiln dot */}
          <circle cx="16" cy="13.5" r="2.6" fill="#C9603B" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'font-display font-semibold tracking-[-0.025em]',
            inverted ? 'text-[#FAF7F2]' : 'text-[#1E1A16]',
            sizes.text
          )}
        >
          KalaSangam
        </span>
        <span
          className={cn(
            'mt-1 font-medium uppercase tracking-[0.16em]',
            inverted ? 'text-[#FAF7F2]/60' : 'text-[#7A6F62]',
            sizes.sub
          )}
        >
          Craft Market Studio
        </span>
      </span>
    </span>
  );

  if (!asLink) return inner;

  return (
    <Link to={to} className="group inline-flex items-center" aria-label={to === '/marketplace' ? 'KalaSangam Marketplace' : 'KalaSangam Home'}>
      {inner}
    </Link>
  );
}
