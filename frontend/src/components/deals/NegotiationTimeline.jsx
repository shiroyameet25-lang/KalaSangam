import { ArrowDown, CheckCircle2, Hand, ShoppingBag, XCircle } from 'lucide-react';
import { formatINR } from '../../utils/formatters';

export function NegotiationTimeline({ history = [] }) {
  if (!history.length) return null;

  return (
    <div className="space-y-3">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7A6F62]">
        Negotiation History
      </p>

      <ol className="space-y-2.5">
        {history.map((entry, idx) => {
          const isArtisan = entry.senderRole === 'artisan';
          const isConfirmed = entry.action === 'Deal Confirmed';
          const isRejected = entry.action === 'Rejected';

          return (
            <li key={`${entry.timestamp}-${idx}`} className="flex flex-col items-start">
              <div
                className={`w-full rounded-2xl border p-3.5 text-sm ${
                  isConfirmed
                    ? 'border-[#C5D8D0] bg-[#F2F7F4]'
                    : isRejected
                    ? 'border-[#E7D8D0] bg-[#FAF4F1]'
                    : isArtisan
                    ? 'border-[#E7D0C2] bg-[#FCF6F2]'
                    : 'border-[#E5DCCD] bg-white'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E1A16]">
                    {isConfirmed ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#1F3B34]" aria-hidden="true" />
                    ) : isRejected ? (
                      <XCircle className="h-3.5 w-3.5 text-[#963E1F]" aria-hidden="true" />
                    ) : isArtisan ? (
                      <Hand className="h-3.5 w-3.5 text-[#B8502C]" aria-hidden="true" />
                    ) : (
                      <ShoppingBag className="h-3.5 w-3.5 text-[#1F3B34]" aria-hidden="true" />
                    )}
                    <span>
                      {isArtisan ? 'Artisan' : 'Buyer'} · {entry.senderName}
                    </span>
                  </span>
                  <span className="text-[10.5px] font-medium text-[#7A6F62]">
                    {entry.timestamp}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-xs text-[#52493F]">
                  <span>
                    <strong className="text-[#1E1A16]">{entry.quantity}</strong> pieces
                  </span>
                  <span>
                    <strong className="text-[#1E1A16]">{formatINR(entry.unitPrice)}</strong> / piece
                  </span>
                  <span>
                    Total:{' '}
                    <strong className="text-[#1E1A16]">{formatINR(entry.total)}</strong>
                  </span>
                  <span className="font-semibold text-[#963E1F]">{entry.action}</span>
                </div>

                {entry.message && (
                  <p className="mt-1.5 text-xs leading-relaxed text-[#52493F]">
                    “{entry.message}”
                  </p>
                )}
              </div>

              {idx < history.length - 1 && (
                <div className="flex w-full justify-center py-1 text-[#C4B7A4]" aria-hidden="true">
                  <ArrowDown className="h-3.5 w-3.5" />
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
