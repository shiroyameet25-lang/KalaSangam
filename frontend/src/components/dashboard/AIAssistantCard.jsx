import { ArrowRight, Calculator, Languages, Sparkles } from 'lucide-react';
import { Button } from '../ui/Button';
import { cn } from '../../utils/cn';

const ICON_MAP = {
  Sparkles,
  Languages,
  Calculator,
};

const STYLES = {
  terracotta: {
    card: 'from-[#FFFFFF] via-[#FFF9F6] to-[#F9EAE3] border-[#EDD1C4]',
    iconWrap: 'bg-[#B8502C] text-white shadow-[0_8px_20px_-8px_rgba(184,80,44,0.55)]',
    tag: 'bg-[#F7E6DE] text-[#963E1F]',
    orb: 'bg-[#B8502C]/10',
  },
  forest: {
    card: 'from-[#FFFFFF] via-[#F7FBF9] to-[#E6F0EC] border-[#CADBD4]',
    iconWrap: 'bg-[#1F3B34] text-white shadow-[0_8px_20px_-8px_rgba(31,59,52,0.45)]',
    tag: 'bg-[#E2ECE8] text-[#1F3B34]',
    orb: 'bg-[#1F3B34]/10',
  },
  zari: {
    card: 'from-[#FFFFFF] via-[#FCF9F1] to-[#F5ECDB] border-[#E7D6B6]',
    iconWrap: 'bg-[#A67B3E] text-white shadow-[0_8px_20px_-8px_rgba(166,123,62,0.5)]',
    tag: 'bg-[#F4EBD9] text-[#7D5B26]',
    orb: 'bg-[#B88B4A]/14',
  },
};

export function AIAssistantCard({ tool }) {
  const Icon = ICON_MAP[tool.icon] || Sparkles;
  const theme = STYLES[tool.tone] || STYLES.terracotta;

  return (
    <article
      className={cn(
        'group relative flex h-full flex-col overflow-hidden rounded-[24px] border bg-gradient-to-br p-6 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_18px_38px_-22px_rgba(30,26,22,0.14)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_24px_48px_-20px_rgba(30,26,22,0.18)]',
        theme.card
      )}
    >
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full blur-2xl transition-transform duration-500 group-hover:scale-125',
          theme.orb
        )}
      />

      <div className="relative flex items-center justify-between gap-3">
        <span
          className={cn(
            'flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105',
            theme.iconWrap
          )}
        >
          <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
        </span>
        <span
          className={cn(
            'rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em]',
            theme.tag
          )}
        >
          {tool.tag}
        </span>
      </div>

      <h3 className="relative mt-5 font-display text-[22px] font-medium leading-snug tracking-[-0.02em] text-[#1E1A16]">
        {tool.title}
      </h3>
      <p className="relative mt-2 text-[14px] leading-[1.65] text-[#52493F]">
        {tool.description}
      </p>

      <div className="relative mt-auto pt-6">
        <Button
          to={tool.to}
          variant="outline"
          size="sm"
          rightIcon={ArrowRight}
          className="w-full justify-between bg-white/85 px-4"
        >
          {tool.cta}
        </Button>
      </div>
    </article>
  );
}
