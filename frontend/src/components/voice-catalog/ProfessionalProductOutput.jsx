import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  Edit3,
  Eye,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { ListingQuality } from './ListingQuality';
import { cn } from '../../utils/cn';
import { useLanguage } from '../../hooks/useLanguage';

/**
 * Editable Original vs. Professional English comparison output.
 */
export function ProfessionalProductOutput({
  language,
  originalText,
  english,
  isEditing,
  applied,
  onToggleEdit,
  onChangeEnglish,
  onRegenerate,
  onUseDescription,
  onPreviewListing,
}) {
  const { t } = useLanguage();
  const [tab, setTab] = useState('en');

  const handleHighlightChange = (index, value) => {
    const next = [...english.highlights];
    next[index] = value;
    onChangeEnglish?.({ ...english, highlights: next });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-5 rounded-[24px] border border-[#E5D8C5] bg-white p-5 shadow-[0_14px_38px_-22px_rgba(30,26,22,0.16)] sm:p-6"
    >
      {/* Header + Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE8DC] pb-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#1F3B34]">
            <Sparkles className="h-3.5 w-3.5 text-[#B8502C]" aria-hidden="true" />
            {t('cataloger.profOutputTitle')}
          </p>
          <p className="mt-0.5 text-xs text-[#7A6F62]">
            {t('cataloger.profOutputSub')}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Language comparison tabs"
          className="inline-flex rounded-full border border-[#E5DCCD] bg-[#FAF7F2] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'original'}
            onClick={() => setTab('original')}
            className={cn(
              'min-h-[34px] rounded-full px-3.5 text-xs font-semibold transition cursor-pointer',
              tab === 'original'
                ? 'bg-[#1E1A16] text-white'
                : 'text-[#52493F] hover:text-[#1E1A16]'
            )}
          >
            {t('cataloger.originalTab')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'en'}
            onClick={() => setTab('en')}
            className={cn(
              'min-h-[34px] rounded-full px-3.5 text-xs font-semibold transition cursor-pointer',
              tab === 'en'
                ? 'bg-[#1F3B34] text-white'
                : 'text-[#52493F] hover:text-[#1E1A16]'
            )}
          >
            {t('cataloger.englishTab')}
          </button>
        </div>
      </div>

      {/* Tab Body */}
      <AnimatePresence mode="wait">
        {tab === 'original' ? (
          <motion.div
            key="tab-orig"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className="rounded-2xl border border-[#EFE7DB] bg-[#FAF6F0] p-5"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#963E1F]">
              {t('cataloger.transcribedPrefix')} · {language.label} ({language.native})
            </p>
            <p className="mt-2.5 text-[15.5px] leading-[1.8] text-[#1E1A16]">
              “{originalText}”
            </p>
            <p className="mt-4 text-xs text-[#7A6F62]">
              {t('cataloger.originalSavedHint')}
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="tab-en"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            {/* Product Title */}
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7A6F62]">
                {t('cataloger.productTitleLabel')}
              </span>
              {isEditing ? (
                <input
                  type="text"
                  value={english.title}
                  onChange={(e) => onChangeEnglish?.({ ...english, title: e.target.value })}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#D7CCB9] bg-[#FAF7F2] px-3.5 text-base font-semibold text-[#1E1A16] focus:border-[#B8502C] focus:outline-none"
                />
              ) : (
                <h3 className="mt-1 font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16]">
                  {english.title}
                </h3>
              )}
            </div>

            {/* Description */}
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7A6F62]">
                {t('cataloger.profDescLabel')}
              </span>
              {isEditing ? (
                <textarea
                  rows={4}
                  value={english.description}
                  onChange={(e) =>
                    onChangeEnglish?.({ ...english, description: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#D7CCB9] bg-[#FAF7F2] px-3.5 py-2.5 text-sm leading-relaxed text-[#1E1A16] focus:border-[#B8502C] focus:outline-none"
                />
              ) : (
                <p className="mt-1 text-[14.5px] leading-[1.75] text-[#52493F]">
                  {english.description}
                </p>
              )}
            </div>

            {/* Key Highlights */}
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7A6F62]">
                {t('cataloger.keyHighlightsLabel')}
              </span>
              <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                {english.highlights.map((item, idx) =>
                  isEditing ? (
                    <li key={idx}>
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => handleHighlightChange(idx, e.target.value)}
                        className="min-h-[38px] w-full rounded-xl border border-[#D7CCB9] bg-[#FAF7F2] px-3 text-xs text-[#1E1A16] focus:border-[#B8502C] focus:outline-none"
                      />
                    </li>
                  ) : (
                    <li
                      key={`${item}-${idx}`}
                      className="flex items-start gap-2 rounded-xl border border-[#EFE7DB] bg-[#FAF7F2]/80 px-3 py-2 text-xs font-medium text-[#1E1A16]"
                    >
                      <Check
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1F3B34]"
                        strokeWidth={2.5}
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  )
                )}
              </ul>
            </div>

            {/* Materials & Craft Technique */}
            <div className="grid gap-3 border-t border-[#F2ECE1] pt-4 sm:grid-cols-2">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7A6F62]">
                  {t('cataloger.materialsLabel')}
                </span>
                {isEditing ? (
                  <input
                    type="text"
                    value={english.materials}
                    onChange={(e) =>
                      onChangeEnglish?.({ ...english, materials: e.target.value })
                    }
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#D7CCB9] bg-[#FAF7F2] px-3 text-xs font-medium text-[#1E1A16] focus:border-[#B8502C] focus:outline-none"
                  />
                ) : (
                  <p className="mt-1 text-sm font-medium text-[#1E1A16]">
                    {english.materials}
                  </p>
                )}
              </div>

              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7A6F62]">
                  {t('cataloger.techniqueLabel')}
                </span>
                {isEditing ? (
                  <input
                    type="text"
                    value={english.technique}
                    onChange={(e) =>
                      onChangeEnglish?.({ ...english, technique: e.target.value })
                    }
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#D7CCB9] bg-[#FAF7F2] px-3 text-xs font-medium text-[#1E1A16] focus:border-[#B8502C] focus:outline-none"
                  />
                ) : (
                  <p className="mt-1 text-sm font-medium text-[#1E1A16]">
                    {english.technique}
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Listing Quality */}
      <ListingQuality score={english.qualityScore || 92} />

      {/* Action Controls */}
      <div className="flex flex-wrap items-center gap-2.5 border-t border-[#EFE8DC] pt-4">
        <Button
          type="button"
          variant="primary"
          size="md"
          leftIcon={applied ? CheckCircle2 : Check}
          onClick={onUseDescription}
          className="flex-1 sm:flex-none"
        >
          {applied ? t('cataloger.appliedToProduct') : t('cataloger.useDescription')}
        </Button>

        <Button
          type="button"
          variant="outline"
          size="md"
          leftIcon={Edit3}
          onClick={onToggleEdit}
        >
          {isEditing ? t('cataloger.doneEditing') : t('common.edit')}
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="md"
          leftIcon={RefreshCw}
          onClick={onRegenerate}
        >
          {t('cataloger.regenerate')}
        </Button>

        {onPreviewListing && (
          <Button
            to="/marketplace/product/artisan-draft"
            variant="secondary"
            size="md"
            leftIcon={Eye}
            onClick={onPreviewListing}
            className="sm:ml-auto"
          >
            {t('cataloger.previewListing')}
          </Button>
        )}
      </div>
    </motion.div>
  );
}
