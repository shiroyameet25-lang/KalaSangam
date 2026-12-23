import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { FadeUp } from '../common/MotionPrimitives';
import { cn } from '../../utils/cn';

const AVAILABLE_INTERESTS = [
  'Handloom',
  'Pottery',
  'Embroidery',
  'Woodcraft',
  'Metalcraft',
  'Tribal Art',
  'Textiles',
  'Jewelry',
];

export function InterestSelector({ selected, onToggle }) {
  return (
    <FadeUp className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B8502C]">
            Personalization
          </p>
          <h2 className="mt-1 font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16] sm:text-[28px]">
            My Craft Interests
          </h2>
          <p className="mt-1 text-sm text-[#52493F]">
            Tap crafts you enjoy to shape your recommendations below.
          </p>
        </div>
        <span className="text-xs font-medium text-[#7A6F62]">
          {selected.length} selected
        </span>
      </div>

      <div className="flex flex-wrap gap-2.5">
        {AVAILABLE_INTERESTS.map((interest) => {
          const active = selected.includes(interest);
          return (
            <motion.button
              key={interest}
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => onToggle(interest)}
              aria-pressed={active}
              className={cn(
                'inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-4 text-xs font-semibold transition-all duration-200 cursor-pointer sm:text-[13px]',
                active
                  ? 'border-[#1F3B34] bg-[#1F3B34] text-[#FAF7F2] shadow-[0_8px_18px_-12px_rgba(31,59,52,0.55)]'
                  : 'border-[#E0D6C6] bg-white text-[#52493F] hover:border-[#B8502C]/50 hover:text-[#1E1A16]'
              )}
            >
              {active && <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />}
              <span>{interest}</span>
            </motion.button>
          );
        })}
      </div>
    </FadeUp>
  );
}
