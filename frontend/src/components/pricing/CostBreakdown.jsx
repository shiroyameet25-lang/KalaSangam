import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { IndianRupee } from 'lucide-react';
import { formatINR } from '../../utils/formatters';

function AnimatedINR({ value, className }) {
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    let raf;
    const start = performance.now();
    const from = display;
    const delta = value - from;
    if (delta === 0) return;

    const tick = (now) => {
      const p = Math.min((now - start) / 280, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(from + delta * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return <span className={className}>{formatINR(display)}</span>;
}

function CostField({ id, label, value, onChange, hint }) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-xs font-semibold text-[#1E1A16]">
          {label}
        </label>
        {hint && <span className="text-[10px] text-[#7A6F62]">{hint}</span>}
      </div>
      <div className="flex items-center rounded-xl border border-[#E2D8C7] bg-[#FAF7F2]/65 px-3.5 transition focus-within:border-[#B8502C] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#B8502C]/15">
        <IndianRupee className="h-3.5 w-3.5 shrink-0 text-[#7A6F62]" aria-hidden="true" />
        <input
          id={id}
          type="number"
          min="0"
          step="10"
          inputMode="numeric"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="0"
          className="min-h-[44px] w-full bg-transparent pl-2 text-sm font-semibold text-[#1E1A16] placeholder:font-normal placeholder:text-[#9C9182] focus:outline-none"
        />
      </div>
    </div>
  );
}

/**
 * Clean cost inputs card with smooth animated Total Cost calculation.
 */
export function CostBreakdown({ costs, onChange, totalCost, error }) {
  return (
    <section className="rounded-[24px] border border-[#E8E0D4] bg-white p-5 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_14px_34px_-22px_rgba(30,26,22,0.12)] sm:p-6">
      <div className="mb-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7D5B26]">
          Step 2 · Cost Breakdown
        </p>
        <h2 className="mt-0.5 font-display text-xl font-medium text-[#1E1A16]">
          Your Costs
        </h2>
        <p className="mt-1 text-xs text-[#7A6F62]">
          Enter approximate cost per piece in ₹.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <CostField
          id="cost-raw-material"
          label="Raw Material Cost"
          value={costs.material}
          onChange={(val) => onChange('material', val)}
          hint="Yarn, clay, cane"
        />
        <CostField
          id="cost-labour"
          label="Labour / Making Cost"
          value={costs.labour}
          onChange={(val) => onChange('labour', val)}
          hint="Your craft time"
        />
        <CostField
          id="cost-packaging"
          label="Packaging Cost"
          value={costs.packaging}
          onChange={(val) => onChange('packaging', val)}
          hint="Box, wrap, tag"
        />
        <CostField
          id="cost-other"
          label="Other Costs"
          value={costs.other}
          onChange={(val) => onChange('other', val)}
          hint="Transport, misc"
        />
      </div>

      {error && (
        <p role="alert" className="mt-3 text-xs font-medium text-[#B8502C]">
          {error}
        </p>
      )}

      {/* Animated Total Cost Bar */}
      <motion.div
        layout
        className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E7D6B6] bg-gradient-to-r from-[#FCF9F1] to-[#F5ECDB] px-5 py-4"
      >
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D5B26]">
            Total Cost (per unit)
          </p>
          <p className="mt-0.5 text-xs text-[#7A6F62]">
            Automatically summed from your entries
          </p>
        </div>

        <AnimatedINR
          value={totalCost}
          className="font-display text-3xl font-medium tracking-[-0.03em] text-[#1E1A16]"
        />
      </motion.div>
    </section>
  );
}
