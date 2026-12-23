import { AnimatedCounter } from '../common/AnimatedCounter';

export function ArtisanStats({ stats }) {
  return (
    <section aria-label="Artisan profile statistics" className="space-y-2.5">
      <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.id}
            className="rounded-[22px] border border-[#E8E0D4] bg-white p-5 text-center shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#D7CCB9] sm:text-left"
          >
            <p className="font-display text-3xl font-medium tracking-[-0.03em] text-[#1E1A16] sm:text-[38px]">
              <AnimatedCounter
                value={stat.value}
                suffix={stat.suffix}
                decimals={stat.decimals || 0}
              />
            </p>
            <p className="mt-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#7A6F62]">
              {stat.label}
            </p>
          </div>
        ))}
      </div>
      <p className="text-right text-[11px] text-[#7A6F62]">
        Sample demo figures displayed for profile preview.
      </p>
    </section>
  );
}
