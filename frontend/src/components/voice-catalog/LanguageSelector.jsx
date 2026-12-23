import { Globe } from 'lucide-react';
import { VOICE_LANGUAGES } from '../../data/voiceCatalogData';
import { cn } from '../../utils/cn';

/**
 * Clean 12-language dropdown selector controlling the voice-input experience.
 * Displays native script alongside English so artisans never need English fluency.
 */
export function LanguageSelector({ value, onChange, disabled = false, className }) {
  return (
    <label className={cn('block', className)}>
      <span className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#963E1F]">
        <Globe className="h-3.5 w-3.5" aria-hidden="true" />
        Product Description Language
      </span>
      <select
        value={value}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.value)}
        aria-label="Product Description Language"
        className="min-h-[48px] w-full cursor-pointer appearance-none rounded-2xl border border-[#DFD5C5] bg-white px-4 pr-10 text-[15px] font-medium text-[#1E1A16] shadow-[0_2px_10px_-4px_rgba(30,26,22,0.08)] transition bg-[url('data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20width%3D%2716%27%20height%3D%2716%27%20viewBox%3D%270%200%2024%2024%27%20fill%3D%27none%27%20stroke%3D%27%2352493F%27%20stroke-width%3D%272%27%20stroke-linecap%3D%27round%27%20stroke-linejoin%3D%27round%27%3E%3Cpath%20d%3D%27m6%209%206%206%206-6%27/%3E%3C/svg%3E')] bg-[length:16px] bg-[position:right_14px_center] bg-no-repeat hover:border-[#B8502C]/55 focus:border-[#B8502C] focus:outline-none focus:ring-2 focus:ring-[#B8502C]/15 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {VOICE_LANGUAGES.map((lang) => (
          <option key={lang.id} value={lang.id}>
            {lang.optionLabel}
          </option>
        ))}
      </select>
    </label>
  );
}
