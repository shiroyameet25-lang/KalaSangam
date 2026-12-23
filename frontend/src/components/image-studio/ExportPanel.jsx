import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Download,
  Lightbulb,
  Pencil,
  RotateCcw,
  Save,
  Sparkles,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { MARKETPLACE_PRESETS, PHOTOGRAPHY_TIPS } from '../../data/dummyData';
import { EDITORIAL_EASE } from '../common/MotionPrimitives';
import { cn } from '../../utils/cn';

function QualityRing({ score, enhanced }) {
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (score / 100) * circumference;

  return (
    <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
      <svg viewBox="0 0 96 96" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle
          cx="48"
          cy="48"
          r={radius}
          fill="none"
          stroke="#EFE7DB"
          strokeWidth="8"
        />
        <motion.circle
          cx="48"
          cy="48"
          r={radius}
          fill="none"
          stroke={enhanced ? '#1F3B34' : '#B88B4A'}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={false}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 0.9, ease: EDITORIAL_EASE }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-2xl font-medium tracking-[-0.03em] text-[#1E1A16]">
          {score}%
        </span>
      </div>
    </div>
  );
}

/**
 * Right-column panel: Quality Ring, Marketplace Presets, Studio Actions & Tips.
 */
export function ExportPanel({
  hasImage,
  isProcessing,
  isEnhanced,
  presetId,
  onSelectPreset,
  onEnhance,
  onReset,
  onSave,
  onEditAgain,
  onDownload,
  feedback,
}) {
  const qualityScore = isEnhanced ? 94 : 62;

  return (
    <div className="space-y-5">
      {/* 1. Image Quality Indicator */}
      <section className="rounded-[24px] border border-[#E8E0D4] bg-white p-5 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_14px_34px_-22px_rgba(30,26,22,0.12)]">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7D5B26]">
              Image Quality
            </p>
            <h2 className="mt-0.5 font-display text-xl font-medium text-[#1E1A16]">
              {isEnhanced ? 'Marketplace Ready' : 'Good Start'}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#7A6F62]">
              {isEnhanced
                ? 'Before: 62% → After AI: 94%'
                : 'Sample score improves after AI polish.'}
            </p>
          </div>
          <QualityRing score={qualityScore} enhanced={isEnhanced} />
        </div>
      </section>

      {/* 2. Studio Primary Actions */}
      <section className="rounded-[24px] border border-[#E8E0D4] bg-white p-5 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_14px_34px_-22px_rgba(30,26,22,0.12)]">
        <h2 className="mb-3.5 font-display text-xl font-medium text-[#1E1A16]">
          Studio Actions
        </h2>

        {!isEnhanced ? (
          <div className="space-y-2.5">
            <Button
              type="button"
              variant="primary"
              size="md"
              leftIcon={Sparkles}
              disabled={!hasImage || isProcessing}
              onClick={onEnhance}
              className="w-full"
            >
              {isProcessing ? 'Enhancing…' : 'Enhance with AI'}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="md"
              leftIcon={RotateCcw}
              disabled={!hasImage || isProcessing}
              onClick={onReset}
              className="w-full"
            >
              Reset
            </Button>
          </div>
        ) : (
          <div className="space-y-2.5">
            <Button
              type="button"
              variant="secondary"
              size="md"
              leftIcon={Save}
              onClick={onSave}
              className="w-full"
            >
              Save Enhanced Image
            </Button>
            <Button
              type="button"
              variant="outline"
              size="md"
              leftIcon={Pencil}
              onClick={onEditAgain}
              className="w-full"
            >
              Edit Again
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              leftIcon={Download}
              onClick={onDownload}
              className="w-full"
            >
              Download Preview
            </Button>
            <Button
              to="/auto-cataloger"
              variant="primary"
              size="sm"
              rightIcon={ArrowRight}
              className="w-full"
            >
              Continue to Auto-Cataloger
            </Button>
          </div>
        )}

        {feedback && (
          <p
            role="status"
            className="mt-3 flex items-center gap-1.5 rounded-xl bg-[#E2ECE8]/80 px-3 py-2 text-xs font-medium text-[#1F3B34]"
          >
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{feedback}</span>
          </p>
        )}
      </section>

      {/* 3. Marketplace Presets */}
      <section className="rounded-[24px] border border-[#E8E0D4] bg-white p-5 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_14px_34px_-22px_rgba(30,26,22,0.12)]">
        <div className="mb-3.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B8502C]">
            Export Format
          </p>
          <h2 className="mt-0.5 font-display text-xl font-medium text-[#1E1A16]">
            Marketplace Presets
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {MARKETPLACE_PRESETS.map((preset) => {
            const active = presetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset.id)}
                aria-pressed={active}
                className={cn(
                  'flex flex-col items-start rounded-2xl border p-3 text-left transition-all duration-200 cursor-pointer',
                  active
                    ? 'border-[#B8502C] bg-[#FCF4F0] shadow-[0_8px_20px_-14px_rgba(184,80,44,0.35)]'
                    : 'border-[#EFE7DB] bg-[#FAF7F2]/60 hover:border-[#D7CCB9] hover:bg-white'
                )}
              >
                <div className="mb-2 flex h-9 w-full items-center justify-center rounded-xl bg-[#F2ECE1]/90">
                  <span
                    className={cn(
                      'rounded-[4px] border-2 transition-colors',
                      active
                        ? 'border-[#B8502C] bg-[#F7E6DE]'
                        : 'border-[#B7AB99] bg-white',
                      preset.id === 'standard' && 'h-5 w-7',
                      preset.id === 'square' && 'h-6 w-6',
                      preset.id === 'social' && 'h-7 w-5',
                      preset.id === 'catalog' && 'h-4 w-8'
                    )}
                    aria-hidden="true"
                  />
                </div>
                <p className="text-xs font-semibold leading-tight text-[#1E1A16]">
                  {preset.title}
                </p>
                <p className="mt-0.5 text-[10px] font-medium text-[#7A6F62]">
                  {preset.ratio} · {preset.use}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. Subtle AI Photography Tips */}
      <section className="rounded-[22px] border border-[#EFE6D8] bg-[#FBF8F3] p-5">
        <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#7D5B26]">
          <Lightbulb className="h-4 w-4" aria-hidden="true" />
          <span>AI Photography Tips</span>
        </div>
        <ul className="space-y-2">
          {PHOTOGRAPHY_TIPS.map((tip) => (
            <li key={tip} className="flex items-start gap-2 text-xs leading-relaxed text-[#52493F]">
              <span
                aria-hidden="true"
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B88B4A]"
              />
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
