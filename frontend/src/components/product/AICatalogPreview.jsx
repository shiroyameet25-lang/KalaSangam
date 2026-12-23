import { CheckCircle2, Globe, Loader2, Sparkles, Tag } from 'lucide-react';
import { Skeleton } from '../ui/Skeleton';
import { ProductImage } from './ProductImage';
import { AI_CATALOG_PLACEHOLDER } from '../../data/dummyData';

/**
 * Right-column live AI Catalog Preview card (frontend UI placeholder).
 */
export function AICatalogPreview({
  form,
  coverImage,
  generated,
  isGenerating,
  onGenerate,
  selectedMarketplacesCount,
}) {
  const displayTitle = form.name.trim() || AI_CATALOG_PLACEHOLDER.title;
  const displayDescription = generated
    ? form.description.trim() || AI_CATALOG_PLACEHOLDER.description
    : 'AI-generated professional product description will appear here.';

  return (
    <aside
      aria-label="AI Catalog Preview"
      className="space-y-5 lg:sticky lg:top-[96px]"
    >
      <div className="overflow-hidden rounded-[26px] border border-[#E5D8C5] bg-white shadow-[0_2px_12px_-2px_rgba(30,26,22,0.04),0_22px_50px_-24px_rgba(30,26,22,0.16)]">
        {/* Card Header */}
        <div className="flex items-center justify-between border-b border-[#F2ECE1] bg-[#FBF8F3] px-5 py-4">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#1F3B34] text-white">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-display text-lg font-medium leading-tight text-[#1E1A16]">
                AI Catalog Preview
              </h3>
              <p className="text-[11px] text-[#7A6F62]">Live storefront snapshot</p>
            </div>
          </div>
          {generated && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#E2ECE8] px-2.5 py-1 text-[10px] font-semibold text-[#1F3B34]">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              Ready
            </span>
          )}
        </div>

        {/* Cover Thumbnail */}
        {coverImage && (
          <div className="relative aspect-[16/10] overflow-hidden border-b border-[#F2ECE1] bg-[#F2ECE1]">
            <ProductImage
              image={coverImage.url}
              alt="Selected cover preview"
              className="h-full w-full object-cover"
            />
            <span className="absolute bottom-3 left-3 rounded-full bg-[#1E1A16]/72 px-2.5 py-1 text-[10px] font-medium text-[#FAF7F2] backdrop-blur-sm">
              Cover Photo
            </span>
          </div>
        )}

        {/* Body */}
        <div className="space-y-5 p-5 sm:p-6">
          {isGenerating ? (
            <div className="space-y-4">
              <Skeleton className="h-6 w-3/4" />
              <div className="space-y-2">
                <Skeleton className="h-3.5 w-full" />
                <Skeleton className="h-3.5 w-11/12" />
                <Skeleton className="h-3.5 w-4/5" />
              </div>
              <div className="flex gap-2">
                <Skeleton className="h-6 w-20 rounded-full" />
                <Skeleton className="h-6 w-16 rounded-full" />
                <Skeleton className="h-6 w-24 rounded-full" />
              </div>
            </div>
          ) : (
            <>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
                  Product Title
                </p>
                <p className="mt-1 font-display text-[22px] font-medium leading-snug tracking-[-0.02em] text-[#1E1A16]">
                  {displayTitle}
                </p>
                {form.category && (
                  <p className="mt-1 text-xs font-medium text-[#B8502C]">
                    {form.category}
                    {form.craftType ? ` · ${form.craftType}` : ''}
                  </p>
                )}
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
                  Description
                </p>
                <p
                  className={`mt-1.5 text-[13.5px] leading-[1.68] ${
                    generated ? 'text-[#52493F]' : 'italic text-[#7A6F62]'
                  }`}
                >
                  {displayDescription}
                </p>
              </div>

              {/* Tags */}
              <div>
                <p className="mb-2 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
                  <Tag className="h-3 w-3" aria-hidden="true" />
                  Tags
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {AI_CATALOG_PLACEHOLDER.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[#E8E0D4] bg-[#FAF7F2] px-2.5 py-1 text-[11px] font-medium text-[#52493F]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* SEO Keywords */}
              <div>
                <p className="mb-2 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
                  <Globe className="h-3 w-3" aria-hidden="true" />
                  SEO Keywords
                </p>
                <ul className="space-y-1.5">
                  {AI_CATALOG_PLACEHOLDER.seoKeywords.map((kw) => (
                    <li
                      key={kw}
                      className="flex items-center gap-2 rounded-xl bg-[#F4F8F6] px-3 py-1.5 text-xs font-medium text-[#1F3B34]"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-[#1F3B34]/60" aria-hidden="true" />
                      {kw}
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}

          {/* Generate CTA */}
          <button
            type="button"
            onClick={onGenerate}
            disabled={isGenerating}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#1E1A16] px-5 text-sm font-semibold text-[#FAF7F2] shadow-[0_10px_24px_-10px_rgba(30,26,22,0.5)] transition hover:bg-[#2E2721] disabled:opacity-70 cursor-pointer"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-[#DFB97E]" aria-hidden="true" />
                <span>Generating Preview…</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 text-[#DFB97E]" aria-hidden="true" />
                <span>Generate Catalog with AI</span>
              </>
            )}
          </button>

          <p className="text-center text-[11px] leading-relaxed text-[#7A6F62]">
            UI placeholder preview · Channels selected: <span className="font-semibold text-[#1E1A16]">{selectedMarketplacesCount}</span>
          </p>
        </div>
      </div>

      {/* Quiet Reassurance Note */}
      <div className="rounded-2xl border border-[#E8E0D4] bg-[#F2ECE1]/65 p-4 text-xs leading-relaxed text-[#52493F]">
        <p className="font-semibold text-[#1E1A16]">Simple &amp; stress-free</p>
        <p className="mt-1">
          You can save your work as a draft anytime and polish photos or translations later inside the AI studios.
        </p>
      </div>
    </aside>
  );
}
