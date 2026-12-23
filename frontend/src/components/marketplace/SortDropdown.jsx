import { ArrowUpDown } from 'lucide-react';
import { MARKETPLACE_SORT_OPTIONS } from '../../data/dummyData';
import { useLanguage } from '../../hooks/useLanguage';

export function SortDropdown({ value, onChange }) {
  const { t } = useLanguage();

  return (
    <label className="relative inline-flex items-center">
      <span className="sr-only">{t('catalog.sortBy', {}, 'Sort products')}</span>
      <ArrowUpDown
        className="pointer-events-none absolute left-3.5 h-3.5 w-3.5 text-[#7A6F62]"
        aria-hidden="true"
      />
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-[40px] cursor-pointer appearance-none rounded-full border border-[#E2D8C7] bg-white pl-9 pr-8 text-xs font-semibold text-[#1E1A16] bg-[url('data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20width%3D%2714%27%20height%3D%2714%27%20viewBox%3D%270%200%2024%2024%27%20fill%3D%27none%27%20stroke%3D%27%2352493F%27%20stroke-width%3D%272%27%20stroke-linecap%3D%27round%27%20stroke-linejoin%3D%27round%27%3E%3Cpath%20d%3D%27m6%209%206%206%206-6%27/%3E%3C/svg%3E')] bg-[length:14px] bg-[position:right_12px_center] bg-no-repeat transition hover:border-[#D7CCB9] focus:border-[#B8502C] focus:outline-none"
      >
        {MARKETPLACE_SORT_OPTIONS.map((opt) => (
          <option key={opt.id} value={opt.id}>
            {opt.i18nKey ? t(opt.i18nKey, {}, opt.label) : opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}
