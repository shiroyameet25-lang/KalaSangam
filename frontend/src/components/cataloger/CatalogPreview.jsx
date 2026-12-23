import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  Circle,
  Globe,
  Mic,
  Pencil,
  Save,
  Sparkles,
} from 'lucide-react';
import { LanguageTabs } from './LanguageTabs';
import { SEOKeywords } from './SEOKeywords';
import { FollowUpQuestions } from './FollowUpQuestions';
import { TiltSurface } from '../ui/TiltSurface';
import { MEDIA } from '../../data/dummyData';
import { EDITORIAL_EASE } from '../common/MotionPrimitives';
import { formatINR } from '../../utils/formatters';
import { cn } from '../../utils/cn';

/**
 * Empty state featuring a tasteful minimal 3D Voice → Language → Catalog illustration.
 */
function EmptyCatalogStage({ selectedLanguage, onGenerate }) {
  return (
    <div className="jaali-pattern flex min-h-[460px] flex-col items-center justify-center rounded-[26px] border border-[#E5D8C5] bg-gradient-to-br from-[#FFFFFF] via-[#FBF6EE] to-[#F2E9DA] px-6 py-12 text-center shadow-[0_2px_12px_-2px_rgba(30,26,22,0.04),0_20px_48px_-24px_rgba(30,26,22,0.14)] sm:px-10">
      <TiltSurface maxTilt={6} sheen={false} className="mb-7 w-full max-w-[260px]">
        <div className="relative mx-auto flex h-[200px] w-[220px] items-center justify-center">
          <div
            className="arch-frame relative h-[176px] w-[148px] overflow-hidden border-2 border-white bg-[#F2ECE1] p-1.5 shadow-[0_24px_50px_-18px_rgba(30,26,22,0.28)]"
            style={{ transform: 'translateZ(6px)' }}
          >
            <img
              src={MEDIA.productDupatta}
              alt="Handmade craft catalog preview"
              className="arch-frame h-full w-full object-cover"
            />
          </div>

          <motion.span
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -left-3 top-6 inline-flex items-center gap-1.5 rounded-2xl border border-[#EBCAB9] bg-white px-3 py-2 text-[11px] font-semibold text-[#963E1F] shadow-[0_14px_28px_-12px_rgba(30,26,22,0.22)]"
            style={{ transform: 'translateZ(26px)' }}
          >
            <Mic className="h-3.5 w-3.5 text-[#B8502C]" aria-hidden="true" />
            {selectedLanguage.native}
          </motion.span>

          <motion.span
            animate={{ y: [0, 4, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
            className="absolute -right-4 bottom-8 inline-flex items-center gap-1.5 rounded-2xl border border-[#C5D8D0] bg-white px-3 py-2 text-[11px] font-semibold text-[#1F3B34] shadow-[0_14px_28px_-12px_rgba(30,26,22,0.22)]"
            style={{ transform: 'translateZ(30px)' }}
          >
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            EN + HI Ready
          </motion.span>
        </div>
      </TiltSurface>

      <h3 className="font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16] sm:text-[26px]">
        AI will create your product description
      </h3>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#52493F]">
        Speak or type in {selectedLanguage.label}. AI turns it into clear, buyer-ready
        <span className="font-semibold text-[#1E1A16]"> English</span> and{' '}
        <span className="font-semibold text-[#1E1A16]">Hindi</span> listings while keeping your original words.
      </p>

      <button
        type="button"
        onClick={onGenerate}
        className="mt-6 inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#1E1A16] px-6 text-sm font-semibold text-[#FAF7F2] shadow-[0_10px_24px_-10px_rgba(30,26,22,0.5)] transition hover:bg-[#2F2821] cursor-pointer"
      >
        <Sparkles className="h-4 w-4 text-[#DFB97E]" aria-hidden="true" />
        <span>Preview {selectedLanguage.label} Example</span>
      </button>
    </div>
  );
}

export function CatalogPreview({
  hasCatalog,
  selectedLanguage,
  activeTab,
  onTabChange,
  catalogContent,
  isEditing,
  onToggleEdit,
  onContentChange,
  onHighlightChange,
  productPrice,
  keywords,
  onAddKeyword,
  onRemoveKeyword,
  onRegenerateKeywords,
  isRegeneratingKeywords,
  onGenerateSample,
  followUpAnswers = {},
  onFollowUpChange,
  dimensions,
  weight,
  onDimensionsChange,
  onWeightChange,
}) {
  if (!hasCatalog) {
    return (
      <EmptyCatalogStage
        selectedLanguage={selectedLanguage}
        onGenerate={onGenerateSample}
      />
    );
  }

  const hasDimensions = Boolean((dimensions || followUpAnswers.size || '').trim());
  const hasWeight = Boolean((weight || '').trim());
  const qualityScore = 82 + (hasDimensions ? 9 : 0) + (hasWeight ? 9 : 0);

  const detectedItems = [
    'Product type',
    'Material',
    'Craft method',
    'Product description',
  ];
  const missingItems = [
    { label: 'Dimensions', done: hasDimensions },
    { label: 'Weight', done: hasWeight },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
      className="space-y-5"
    >
      {/* Main Editable Catalog Card */}
      <section className="overflow-hidden rounded-[26px] border border-[#E5D8C5] bg-white shadow-[0_2px_12px_-2px_rgba(30,26,22,0.04),0_20px_50px_-24px_rgba(30,26,22,0.14)]">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F2ECE1] bg-[#FBF8F3] px-5 py-4 sm:px-6">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1F3B34]">
              Review and edit before publishing
            </p>
            <h2 className="mt-0.5 font-display text-xl font-medium text-[#1E1A16]">
              Generated Product Catalog
            </h2>
          </div>

          <button
            type="button"
            onClick={onToggleEdit}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#D7CCB9] bg-white px-4 text-xs font-semibold text-[#1E1A16] shadow-sm transition hover:border-[#B8502C] hover:text-[#B8502C] cursor-pointer"
          >
            {isEditing ? (
              <>
                <Save className="h-3.5 w-3.5 text-[#1F3B34]" aria-hidden="true" />
                <span>Save Changes</span>
              </>
            ) : (
              <>
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit Catalog</span>
              </>
            )}
          </button>
        </div>

        <div className="space-y-6 p-5 sm:p-6">
          {/* Language Tabs: [ Original Language ] [ English ] [ Hindi ] */}
          <LanguageTabs
            activeTab={activeTab}
            onChange={onTabChange}
            originalLabel={selectedLanguage.label}
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeTab}-${isEditing ? 'edit' : 'view'}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
              className="space-y-6"
            >
              {/* Product Title */}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
                    {activeTab === 'en'
                      ? 'Product Title (Primary Marketplace Version)'
                      : activeTab === 'original'
                      ? `Original Version (${selectedLanguage.label})`
                      : 'Hindi Product Title'}
                  </p>
                  {productPrice && Number(productPrice) > 0 && (
                    <span className="text-sm font-semibold text-[#B8502C]">
                      {formatINR(Number(productPrice))}
                    </span>
                  )}
                </div>

                {isEditing ? (
                  <input
                    type="text"
                    value={catalogContent.title}
                    onChange={(event) => onContentChange('title', event.target.value)}
                    aria-label="Edit product title"
                    className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#D7CCB9] bg-[#FAF7F2] px-3.5 font-display text-xl font-medium text-[#1E1A16] focus:border-[#B8502C] focus:bg-white focus:outline-none"
                  />
                ) : (
                  <h3 className="mt-1.5 font-display text-2xl font-medium leading-snug tracking-[-0.02em] text-[#1E1A16] sm:text-[26px]">
                    {catalogContent.title}
                  </h3>
                )}
              </div>

              {/* Description */}
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
                  {activeTab === 'original' ? 'Preserved Artisan Description' : 'Product Description'}
                </p>
                {isEditing ? (
                  <textarea
                    rows={4}
                    value={catalogContent.description}
                    onChange={(event) => onContentChange('description', event.target.value)}
                    aria-label="Edit product description"
                    className="mt-1.5 w-full resize-y rounded-xl border border-[#D7CCB9] bg-[#FAF7F2] px-3.5 py-2.5 text-[14.5px] leading-[1.7] text-[#1E1A16] focus:border-[#B8502C] focus:bg-white focus:outline-none"
                  />
                ) : (
                  <p className="mt-2 text-[15px] leading-[1.75] text-[#52493F]">
                    {catalogContent.description}
                  </p>
                )}
              </div>

              {/* Product Highlights */}
              <div>
                <p className="mb-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
                  Product Highlights
                </p>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {catalogContent.highlights.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-center gap-2.5 rounded-xl border border-[#EFE7DB] bg-[#FAF7F2]/80 px-3 py-2 text-[13.5px] text-[#1E1A16]"
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E2ECE8] text-[#1F3B34]">
                        <Check className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
                      </span>
                      {isEditing ? (
                        <input
                          type="text"
                          value={item}
                          onChange={(event) => onHighlightChange(idx, event.target.value)}
                          aria-label={`Edit highlight ${idx + 1}`}
                          className="w-full bg-transparent text-[13.5px] font-medium text-[#1E1A16] focus:outline-none"
                        />
                      ) : (
                        <span className="font-medium">{item}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Materials, Craft Type & Optional Dimensions */}
              <div className="grid gap-3.5 border-t border-[#F2ECE1] pt-5 sm:grid-cols-3">
                <div className="rounded-2xl bg-[#FBF8F3] p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
                    Materials
                  </p>
                  {isEditing ? (
                    <input
                      type="text"
                      value={catalogContent.materials}
                      onChange={(event) => onContentChange('materials', event.target.value)}
                      aria-label="Edit materials"
                      className="mt-1.5 w-full rounded-lg border border-[#D7CCB9] bg-white px-2.5 py-1.5 text-sm font-medium text-[#1E1A16] focus:border-[#B8502C] focus:outline-none"
                    />
                  ) : (
                    <p className="mt-1 text-[15px] font-semibold text-[#1E1A16]">
                      {catalogContent.materials}
                    </p>
                  )}
                </div>

                <div className="rounded-2xl bg-[#FBF8F3] p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
                    Craft Type
                  </p>
                  {isEditing ? (
                    <input
                      type="text"
                      value={catalogContent.technique}
                      onChange={(event) => onContentChange('technique', event.target.value)}
                      aria-label="Edit craft type"
                      className="mt-1.5 w-full rounded-lg border border-[#D7CCB9] bg-white px-2.5 py-1.5 text-sm font-medium text-[#1E1A16] focus:border-[#B8502C] focus:outline-none"
                    />
                  ) : (
                    <p className="mt-1 text-[15px] font-semibold text-[#1E1A16]">
                      {catalogContent.technique}
                    </p>
                  )}
                </div>

                <div className="rounded-2xl border border-dashed border-[#DFD5C5] bg-[#FAF7F2]/60 p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
                    Dimensions (Optional)
                  </p>
                  <input
                    type="text"
                    value={dimensions}
                    onChange={(event) => onDimensionsChange?.(event.target.value)}
                    placeholder="e.g. 5.5m × 1.1m"
                    aria-label="Optional dimensions"
                    className="mt-1.5 w-full rounded-lg border border-[#E2D8C7] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1E1A16] placeholder:text-[#9C9182] focus:border-[#B8502C] focus:outline-none"
                  />
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* SEO & Marketplace Keywords */}
      <SEOKeywords
        keywords={keywords}
        isEditing={isEditing}
        onAdd={onAddKeyword}
        onRemove={onRemoveKeyword}
        onRegenerate={onRegenerateKeywords}
        isRegenerating={isRegeneratingKeywords}
      />

      {/* Honest AI Catalog Quality Indicator (82% → 100% when missing info added) */}
      <section className="rounded-[24px] border border-[#E8E0D4] bg-white p-5 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_14px_34px_-22px_rgba(30,26,22,0.12)] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1F3B34]">
              Honest Check
            </p>
            <h3 className="mt-0.5 font-display text-xl font-medium text-[#1E1A16]">
              Catalog Quality
            </h3>
          </div>
          <span
            className={cn(
              'rounded-full px-3 py-1 font-display text-xl font-medium tracking-[-0.02em]',
              qualityScore >= 95
                ? 'bg-[#E2ECE8] text-[#1F3B34]'
                : 'bg-[#F4EBD9] text-[#7D5B26]'
            )}
          >
            {qualityScore}%
          </span>
        </div>

        {/* Horizontal Progress Bar */}
        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#EFE7DB]">
          <motion.div
            animate={{ width: `${qualityScore}%` }}
            transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
            className="h-full rounded-full bg-gradient-to-r from-[#B8502C] via-[#B88B4A] to-[#1F3B34]"
          />
        </div>

        {/* Detected vs Missing */}
        <div className="mt-5 grid gap-4 border-t border-[#F2ECE1] pt-4 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1F3B34]">
              Detected information
            </p>
            <ul className="space-y-1.5">
              {detectedItems.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 text-xs font-medium text-[#1E1A16]"
                >
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-[#1F3B34]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7D5B26]">
              Missing
            </p>
            <ul className="space-y-2">
              {missingItems.map((item) => (
                <li
                  key={item.label}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <span
                    className={cn(
                      'inline-flex items-center gap-2 font-medium',
                      item.done ? 'text-[#1F3B34]' : 'text-[#52493F]'
                    )}
                  >
                    {item.done ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1F3B34]" aria-hidden="true" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-[#B88B4A]" aria-hidden="true" />
                    )}
                    <span>{item.label}</span>
                  </span>

                  {item.label === 'Weight' && !item.done && (
                    <input
                      type="text"
                      value={weight}
                      onChange={(event) => onWeightChange?.(event.target.value)}
                      placeholder="e.g. 450g"
                      aria-label="Add optional weight"
                      className="w-24 rounded-lg border border-[#E2D8C7] bg-[#FAF7F2] px-2 py-1 text-[11px] text-[#1E1A16] placeholder:text-[#9C9182] focus:border-[#B8502C] focus:bg-white focus:outline-none"
                    />
                  )}
                </li>
              ))}
            </ul>
            {qualityScore < 100 && (
              <p className="mt-3 text-[11.5px] font-medium text-[#7D5B26]">
                Add missing details to improve your catalog.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Friendly Follow-Up Questions */}
      {onFollowUpChange && (
        <FollowUpQuestions
          languageId={selectedLanguage.id}
          languageLabel={selectedLanguage.label}
          answers={followUpAnswers}
          onAnswerChange={onFollowUpChange}
        />
      )}
    </motion.div>
  );
}
