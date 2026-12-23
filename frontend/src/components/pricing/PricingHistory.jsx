import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { fetchMyAiPricing } from '../../services/supabaseData';
import { formatINR } from '../../utils/formatters';

export function PricingHistory({ refreshKey = 0 }) {
  const { user, isAuthenticated } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    if (!isAuthenticated || !user?.id) {
      setRecords([]);
      return undefined;
    }
    setLoading(true);
    fetchMyAiPricing(user.id)
      .then((rows) => {
        if (active) setRecords(rows.slice(0, 6));
      })
      .catch(() => {
        if (active) setRecords([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated, user?.id, refreshKey]);

  return (
    <section
      aria-labelledby="pricing-history-heading"
      className="rounded-[24px] border border-[#E8E0D4] bg-white p-5 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_14px_34px_-22px_rgba(30,26,22,0.12)] sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <h3
          id="pricing-history-heading"
          className="font-display text-lg font-medium text-[#1E1A16]"
        >
          Recent Price Checks
        </h3>
        <span className="text-[11px] font-medium text-[#7A6F62]">
          {isAuthenticated ? 'Saved in KalaBackend' : 'Sign in to save history'}
        </span>
      </div>

      {loading ? (
        <div className="grid gap-3 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-[#F2ECE1]" />
          ))}
        </div>
      ) : records.length === 0 ? (
        <p className="rounded-2xl bg-[#FAF7F2] px-4 py-6 text-center text-xs text-[#7A6F62]">
          {isAuthenticated
            ? 'No saved pricing checks yet. Run an analysis and click “Save Analysis” or “Use This Price”.'
            : 'Sign in with your artisan account to view and save your pricing history.'}
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-3">
          {records.map((item) => {
            const finalPrice = Number(item.selected_price ?? item.recommended_price ?? 0);
            const cost = Number(item.total_cost ?? 0);
            const marginPct = finalPrice > 0 ? Math.round(((finalPrice - cost) / finalPrice) * 100) : 0;
            const dateStr = item.created_at
              ? new Date(item.created_at).toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                })
              : '';
            return (
              <div
                key={item.id}
                className="rounded-2xl border border-[#EFE7DB] bg-[#FAF7F2]/70 p-4 transition hover:border-[#D7CCB9] hover:bg-white"
              >
                <p className="truncate text-sm font-semibold text-[#1E1A16]">
                  {item.product_name || 'Custom Craft'}
                </p>
                <div className="mt-2.5 flex items-baseline justify-between gap-2">
                  <span className="font-display text-xl font-medium text-[#1E1A16]">
                    {formatINR(finalPrice)}
                  </span>
                  <span className="rounded-full bg-[#E2ECE8] px-2 py-0.5 text-[10px] font-semibold text-[#1F3B34]">
                    {marginPct}% margin
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] text-[#7A6F62]">
                  <span>Cost {formatINR(cost)}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {dateStr}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
