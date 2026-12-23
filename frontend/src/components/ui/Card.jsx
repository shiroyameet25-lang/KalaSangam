import { cn } from '../../utils/cn';

export function Card({ className, elevated = false, interactive = false, children, ...props }) {
  return (
    <div
      className={cn(
        'rounded-[22px] border border-[#E8E0D4] bg-white',
        elevated
          ? 'shadow-[0_16px_40px_-18px_rgba(30,26,22,0.12),0_1px_2px_rgba(30,26,22,0.04)]'
          : 'shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_12px_32px_-12px_rgba(30,26,22,0.06)]',
        interactive &&
          'transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#D7CCB9] hover:shadow-[0_24px_50px_-20px_rgba(30,26,22,0.16)]',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
