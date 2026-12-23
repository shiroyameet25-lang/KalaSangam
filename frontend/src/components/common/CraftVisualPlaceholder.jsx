import {
  Briefcase,
  Compass,
  Flame,
  Gem,
  Gift,
  Hammer,
  Home,
  Layers,
  Palette,
  ShoppingBasket,
  Sparkles,
  Trees,
} from 'lucide-react';
import { cn } from '../../utils/cn';

const CATEGORY_THEMES = {
  'handloom-textiles': {
    bg: 'bg-[#F3ECE2]',
    accent: 'text-[#8C3B22]',
    ring: 'border-[#E2D2C0]',
    pattern: 'radial-gradient(circle at 18% 22%, rgba(140,59,34,0.12) 0, transparent 48%), repeating-linear-gradient(45deg, rgba(140,59,34,0.045) 0 1px, transparent 1px 12px)',
    icon: Layers,
  },
  'embroidery-textile': {
    bg: 'bg-[#F4EAE6]',
    accent: 'text-[#963E1F]',
    ring: 'border-[#E6CEC4]',
    pattern: 'radial-gradient(circle at 78% 24%, rgba(184,139,74,0.16) 0, transparent 44%), radial-gradient(rgba(150,62,31,0.08) 1px, transparent 1px)',
    patternSize: 'auto, 14px 14px',
    icon: Sparkles,
  },
  'pottery-ceramics': {
    bg: 'bg-[#EAECEF]',
    accent: 'text-[#284E68]',
    ring: 'border-[#D1D8DF]',
    pattern: 'radial-gradient(circle at 25% 75%, rgba(40,78,104,0.14) 0, transparent 52%), repeating-radial-gradient(circle at 50% 50%, rgba(40,78,104,0.04) 0 1px, transparent 1px 14px)',
    icon: Flame,
  },
  'wood-crafts': {
    bg: 'bg-[#EFE8DF]',
    accent: 'text-[#6A482A]',
    ring: 'border-[#DCCEBC]',
    pattern: 'repeating-linear-gradient(90deg, rgba(106,72,42,0.05) 0 2px, transparent 2px 18px), radial-gradient(circle at 80% 70%, rgba(106,72,42,0.12) 0, transparent 50%)',
    icon: Trees,
  },
  'metal-crafts': {
    bg: 'bg-[#F3ECE0]',
    accent: 'text-[#7D5B26]',
    ring: 'border-[#E2D3B5]',
    pattern: 'radial-gradient(circle at 72% 28%, rgba(184,139,74,0.2) 0, transparent 50%), radial-gradient(circle at 22% 80%, rgba(62,48,30,0.08) 0, transparent 42%)',
    icon: Hammer,
  },
  'jewelry-accessories': {
    bg: 'bg-[#F2E9E6]',
    accent: 'text-[#7E3A3C]',
    ring: 'border-[#E1CCCC]',
    pattern: 'radial-gradient(circle at 50% 35%, rgba(184,139,74,0.18) 0, transparent 48%), repeating-linear-gradient(-45deg, rgba(126,58,60,0.04) 0 1px, transparent 1px 16px)',
    icon: Gem,
  },
  'basketry-natural-fiber': {
    bg: 'bg-[#ECEFE6]',
    accent: 'text-[#4B603A]',
    ring: 'border-[#D4DBC9]',
    pattern: 'repeating-linear-gradient(60deg, rgba(75,96,58,0.05) 0 2px, transparent 2px 14px), repeating-linear-gradient(-60deg, rgba(166,123,62,0.05) 0 2px, transparent 2px 14px)',
    icon: ShoppingBasket,
  },
  'leather-traditional': {
    bg: 'bg-[#EFE6DC]',
    accent: 'text-[#5C3A23]',
    ring: 'border-[#DAC8B6]',
    pattern: 'radial-gradient(circle at 28% 28%, rgba(92,58,35,0.14) 0, transparent 50%), repeating-linear-gradient(0deg, rgba(92,58,35,0.035) 0 1px, transparent 1px 10px)',
    icon: Briefcase,
  },
  'paintings-art': {
    bg: 'bg-[#F4ECE3]',
    accent: 'text-[#8F4A2B]',
    ring: 'border-[#E3D1C0]',
    pattern: 'radial-gradient(circle at 20% 25%, rgba(143,74,43,0.14) 0, transparent 45%), radial-gradient(circle at 82% 76%, rgba(31,59,52,0.12) 0, transparent 45%)',
    icon: Palette,
  },
  'home-lifestyle': {
    bg: 'bg-[#E9EFEA]',
    accent: 'text-[#1F3B34]',
    ring: 'border-[#CFDCD4]',
    pattern: 'radial-gradient(circle at 80% 22%, rgba(31,59,52,0.12) 0, transparent 46%), repeating-linear-gradient(90deg, rgba(31,59,52,0.035) 0 1px, transparent 1px 22px)',
    icon: Home,
  },
  'gifts-festive': {
    bg: 'bg-[#F6ECE4]',
    accent: 'text-[#A04E2A]',
    ring: 'border-[#E6CEBD]',
    pattern: 'radial-gradient(circle at 50% 20%, rgba(184,139,74,0.22) 0, transparent 52%), radial-gradient(rgba(160,78,42,0.07) 1.2px, transparent 1.2px)',
    patternSize: 'auto, 18px 18px',
    icon: Gift,
  },
  'traditional-regional': {
    bg: 'bg-[#EEECE6]',
    accent: 'text-[#4A4136]',
    ring: 'border-[#D9D2C5]',
    pattern: 'radial-gradient(circle at 30% 70%, rgba(184,139,74,0.16) 0, transparent 48%), repeating-linear-gradient(45deg, rgba(74,65,54,0.04) 0 1px, transparent 1px 14px)',
    icon: Compass,
  },
};

/**
 * Honest editorial visual placeholder used when a product does not yet have
 * its own dedicated studio photograph. Never substitutes another product's photo.
 */
export function CraftVisualPlaceholder({
  categoryId,
  subcategory,
  productName,
  state,
  angleLabel,
  compact = false,
  showPendingLabel = false,
  className,
}) {
  const theme = CATEGORY_THEMES[categoryId] || CATEGORY_THEMES['traditional-regional'];
  const Icon = theme.icon;

  return (
    <div
      style={{
        backgroundImage: theme.pattern,
        backgroundSize: theme.patternSize || 'auto',
      }}
      className={cn(
        'relative flex h-full w-full flex-col items-center justify-center overflow-hidden p-4 text-center select-none',
        theme.bg,
        className
      )}
    >
      <div
        className={cn(
          'flex items-center justify-center rounded-2xl border bg-white/80 shadow-[0_8px_24px_-12px_rgba(30,26,22,0.18)] backdrop-blur-[2px]',
          theme.ring,
          compact ? 'h-9 w-9 rounded-xl' : 'h-14 w-14'
        )}
      >
        <Icon
          className={cn(theme.accent, compact ? 'h-4 w-4' : 'h-6 w-6')}
          strokeWidth={1.65}
          aria-hidden="true"
        />
      </div>

      {!compact && (
        <div className="mt-3 max-w-[90%] space-y-1">
          {subcategory && (
            <p className={cn('truncate text-[10px] font-bold uppercase tracking-[0.14em]', theme.accent)}>
              {subcategory}
            </p>
          )}
          {productName && (
            <p className="line-clamp-2 font-display text-[13px] font-medium leading-snug text-[#2E2720]">
              {productName}
            </p>
          )}
          <p className="text-[10px] font-medium text-[#7A6F62]">
            {angleLabel || state || (showPendingLabel ? 'Photo pending' : 'Image unavailable')}
          </p>
        </div>
      )}

      {!compact && (
        <span className="pointer-events-none absolute bottom-2.5 right-2.5 rounded-full border border-black/8 bg-white/75 px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.08em] text-[#6D6255]">
          {showPendingLabel ? 'Photo pending' : 'Image unavailable'}
        </span>
      )}
    </div>
  );
}
