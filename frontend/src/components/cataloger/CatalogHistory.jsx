import { Clock, Globe } from 'lucide-react';
import { CATALOGER_HISTORY } from '../../data/dummyData';

/**
 * Quiet compact list of recently generated demo catalogs.
 */
export function CatalogHistory() {
  return (
    <section
      aria-labelledby="catalog-history-heading"
      className="rounded-[24px] border border-[#E8E0D4] bg-white p-5 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_14px_34px_-22px_rgba(30,26,22,0.12)] sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <h3
          id="catalog-history-heading"
          className="font-display text-lg font-medium text-[#1E1A16]"
        >
          Recent Catalogs
        </h3>
        <span className="text-[11px] font-medium text-[#7A6F62]">Demo history</span>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {CATALOGER_HISTORY.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between rounded-2xl border border-[#EFE7DB] bg-[#FAF7F2]/70 p-3.5 transition hover:border-[#D7CCB9] hover:bg-white"
          >
            <p className="text-sm font-semibold text-[#1E1A16]">{item.title}</p>
            <div className="mt-3 flex items-center justify-between text-[11px] text-[#7A6F62]">
              <span className="inline-flex items-center gap-1">
                <Globe className="h-3 w-3 text-[#1F3B34]" aria-hidden="true" />
                {item.languages}
              </span>
              <span className="font-semibold text-[#1F3B34]">{item.score}%</span>
            </div>
            <p className="mt-1 inline-flex items-center gap-1 text-[10px] text-[#7A6F62]">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {item.updated}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
