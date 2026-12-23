import { HelpCircle, CheckCircle2, Sparkles } from 'lucide-react';
import { FOLLOW_UP_QUESTIONS } from '../../data/dummyData';

/**
 * Simple, friendly follow-up questions so AI never invents missing craft details.
 * Artisans can answer in their own regional language.
 */
export function FollowUpQuestions({
  languageId,
  languageLabel,
  answers = {},
  onAnswerChange,
}) {
  const answeredCount = FOLLOW_UP_QUESTIONS.filter(
    (q) => (answers[q.id] || '').trim().length > 0
  ).length;

  return (
    <section
      aria-labelledby="followup-heading"
      className="rounded-[24px] border border-[#E7D6B6] bg-gradient-to-br from-[#FFFDF9] to-[#F9F2E5] p-5 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04)] sm:p-6"
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F4EBD9] text-[#7D5B26]">
            <HelpCircle className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3
              id="followup-heading"
              className="font-display text-lg font-medium text-[#1E1A16] sm:text-xl"
            >
              Help AI complete your catalog
            </h3>
            <p className="mt-0.5 text-xs text-[#52493F]">
              Answer in {languageLabel} or leave blank — AI won’t invent details you didn’t share.
            </p>
          </div>
        </div>

        <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[#7D5B26] border border-[#E5D3B0]">
          {answeredCount} / {FOLLOW_UP_QUESTIONS.length} answered
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {FOLLOW_UP_QUESTIONS.map((item) => {
          const val = answers[item.id] || '';
          const isFilled = val.trim().length > 0;
          const sampleAnswer =
            item.sampleByLang[languageId] || item.sampleByLang.en;

          return (
            <div
              key={item.id}
              className="rounded-2xl border border-[#EFE5D1] bg-white p-3.5"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <label
                  htmlFor={`followup-${item.id}`}
                  className="text-xs font-semibold text-[#1E1A16]"
                >
                  {item.question}
                </label>
                {isFilled && (
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-[#1F3B34]"
                    aria-hidden="true"
                  />
                )}
              </div>

              <input
                id={`followup-${item.id}`}
                type="text"
                value={val}
                onChange={(event) => onAnswerChange(item.id, event.target.value)}
                placeholder={item.placeholder}
                className="min-h-[40px] w-full rounded-xl border border-[#E2D8C7] bg-[#FAF7F2]/70 px-3 text-xs text-[#1E1A16] placeholder:text-[#9C9182] focus:border-[#B8502C] focus:bg-white focus:outline-none"
              />

              {!isFilled && (
                <button
                  type="button"
                  onClick={() => onAnswerChange(item.id, sampleAnswer)}
                  className="mt-2 inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#B8502C] hover:underline cursor-pointer"
                >
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  <span>Try sample ({sampleAnswer})</span>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
