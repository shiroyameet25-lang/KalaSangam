import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';

/**
 * Accessible animated tabs ordered:
 * [ Original Language ] [ English ] [ Hindi ]
 * English is clearly positioned as the marketplace-ready buyer version.
 */
export function LanguageTabs({ activeTab, onChange, originalLabel }) {
  const tabs = [
    { id: 'original', label: `Original (${originalLabel})` },
    { id: 'en', label: 'English', tag: 'Market Ready' },
    { id: 'hi', label: 'Hindi' },
  ];

  return (
    <div
      role="tablist"
      aria-label="Preview catalog language"
      className="flex flex-wrap items-center gap-1 rounded-2xl border border-[#E8E0D4] bg-[#F2ECE1]/85 p-1"
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={cn(
              'relative inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer sm:flex-none sm:px-4',
              isActive ? 'text-[#1E1A16]' : 'text-[#52493F] hover:text-[#1E1A16]'
            )}
          >
            {isActive && (
              <motion.span
                layoutId="cataloger-lang-tab"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-xl bg-white shadow-[0_4px_12px_-4px_rgba(30,26,22,0.16)]"
                aria-hidden="true"
              />
            )}
            <span className="relative z-10">{tab.label}</span>
            {tab.tag && (
              <span
                className={cn(
                  'relative z-10 hidden rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.06em] sm:inline-flex',
                  isActive
                    ? 'bg-[#E2ECE8] text-[#1F3B34]'
                    : 'bg-[#E8E0D4] text-[#52493F]'
                )}
              >
                {tab.tag}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
