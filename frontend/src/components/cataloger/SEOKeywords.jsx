import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, RefreshCw, Tag, X } from 'lucide-react';
import { EDITORIAL_EASE } from '../common/MotionPrimitives';

/**
 * Editable SEO & Marketplace Keywords chip panel.
 */
export function SEOKeywords({
  keywords,
  isEditing,
  onRemove,
  onAdd,
  onRegenerate,
  isRegenerating,
}) {
  const [draftKeyword, setDraftKeyword] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const cleaned = draftKeyword.trim();
    if (!cleaned) return;
    onAdd(cleaned);
    setDraftKeyword('');
  };

  return (
    <section
      aria-label="SEO and marketplace keywords"
      className="rounded-[24px] border border-[#E8E0D4] bg-white p-5 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_14px_34px_-22px_rgba(30,26,22,0.12)] sm:p-6"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F4EBD9] text-[#7D5B26]">
            <Tag className="h-4 w-4" aria-hidden="true" />
          </span>
          <h3 className="font-display text-lg font-medium text-[#1E1A16]">
            SEO &amp; Marketplace Keywords
          </h3>
        </div>

        <button
          type="button"
          onClick={onRegenerate}
          disabled={isRegenerating}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#E2D8C7] bg-[#FAF7F2] px-3.5 text-xs font-semibold text-[#1E1A16] transition hover:border-[#B8502C] hover:text-[#B8502C] disabled:opacity-60 cursor-pointer"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isRegenerating ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>Regenerate Keywords</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <AnimatePresence mode="popLayout">
          {keywords.map((keyword) => (
            <motion.span
              key={keyword}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C5D8D0] bg-[#E2ECE8]/75 px-3.5 py-1.5 text-xs font-semibold text-[#1F3B34]"
            >
              <span>#{keyword}</span>
              {isEditing && (
                <button
                  type="button"
                  onClick={() => onRemove(keyword)}
                  aria-label={`Remove keyword ${keyword}`}
                  className="ml-0.5 rounded-full p-0.5 text-[#1F3B34]/70 transition hover:bg-[#1F3B34]/10 hover:text-[#1F3B34] cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>

      {isEditing && (
        <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
          <input
            type="text"
            value={draftKeyword}
            onChange={(event) => setDraftKeyword(event.target.value)}
            placeholder="Add a keyword…"
            aria-label="Add SEO keyword"
            className="min-h-[40px] flex-1 rounded-full border border-[#E2D8C7] bg-[#FAF7F2] px-4 text-xs text-[#1E1A16] placeholder:text-[#9C9182] focus:border-[#B8502C] focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex min-h-[40px] items-center gap-1 rounded-full bg-[#1F3B34] px-4 text-xs font-semibold text-white transition hover:bg-[#162B26] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add</span>
          </button>
        </form>
      )}
    </section>
  );
}
