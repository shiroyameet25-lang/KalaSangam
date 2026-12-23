import { Search, X } from 'lucide-react';
import { cn } from '../../utils/cn';

/**
 * Reusable accessible search bar with instant clear button.
 */
export function SearchBar({
  value,
  onChange,
  placeholder = 'Search products, crafts or categories…',
  className,
}) {
  return (
    <label className={cn('relative flex w-full items-center', className)}>
      <span className="sr-only">Search marketplace products</span>
      <Search
        className="pointer-events-none absolute left-4 h-[18px] w-[18px] text-[#7A6F62]"
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="min-h-[48px] w-full rounded-full border border-[#E2D8C7] bg-white pl-11 pr-10 text-[15px] text-[#1E1A16] placeholder:text-[#9C9182] shadow-[0_2px_10px_-4px_rgba(30,26,22,0.08)] transition focus:border-[#B8502C] focus:outline-none focus:ring-2 focus:ring-[#B8502C]/15"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-3 flex h-7 w-7 items-center justify-center rounded-full text-[#7A6F62] transition hover:bg-[#F2ECE1] hover:text-[#1E1A16] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </label>
  );
}
