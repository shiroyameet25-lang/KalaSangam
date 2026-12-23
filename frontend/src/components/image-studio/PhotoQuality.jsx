import { Check, Circle } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';

/**
 * Illustrative studio framing checklist (clearly labeled Demo quality score).
 */
export function PhotoQuality({ hasImage = false, isCentered = true, isBalanced = true }) {
  const { t } = useLanguage();
  const checks = [
    { label: t('aiStudio.qualityChecks.detected'), done: hasImage },
    { label: t('aiStudio.qualityChecks.framed', {}, 'Studio backdrop applied'), done: hasImage },
    { label: t('aiStudio.qualityChecks.centered'), done: hasImage && isCentered },
    { label: t('aiStudio.qualityChecks.clean'), done: hasImage && isBalanced },
    { label: t('aiStudio.qualityChecks.ready'), done: hasImage },
  ];
  const doneCount = checks.filter((item) => item.done).length;
  const score = hasImage ? Math.round(52 + (doneCount / checks.length) * 44) : 0;

  return (
    <div className="space-y-3 rounded-[20px] border border-[#DCE6E1] bg-[#F6FAF8] p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1F3B34]">
            {t('aiStudio.studioQuality')}
          </p>
          <p className="text-[10.5px] text-[#52493F]">{t('aiStudio.demoQualityScore')}</p>
        </div>
        <p className="font-display text-2xl font-medium leading-none text-[#1F3B34]">
          {score} <span className="text-xs font-normal text-[#7A6F62]">/ 100</span>
        </p>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-[#DCE6E1]">
        <div
          style={{ width: `${score}%` }}
          className="h-full rounded-full bg-[#1F3B34] transition-all duration-500"
        />
      </div>

      <ul className="space-y-1.5 text-xs">
        {checks.map((item) => (
          <li
            key={item.label}
            className={`flex items-center gap-2 ${
              item.done ? 'font-medium text-[#1E1A16]' : 'text-[#8B8071]'
            }`}
          >
            {item.done ? (
              <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#1F3B34] text-white">
                <Check className="h-2.5 w-2.5" strokeWidth={3} aria-hidden="true" />
              </span>
            ) : (
              <Circle className="h-3.5 w-3.5 shrink-0 text-[#B8AEA0]" aria-hidden="true" />
            )}
            <span>{item.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
