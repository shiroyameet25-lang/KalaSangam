import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  Loader2,
  Mic,
  Pause,
  Pencil,
  Play,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import { cn } from '../../utils/cn';

const WAVE_BARS = [0.35, 0.72, 0.5, 0.92, 0.65, 1, 0.58, 0.85, 0.44, 0.76, 0.52, 0.68];

function formatTimer(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Friendly, approachable "Speak in your language" voice card.
 * Shows detected/transcribed text with an Edit button before generating the catalog.
 */
export function VoiceInput({
  languageLabel,
  nativeLabel,
  recordingState, // 'idle' | 'listening' | 'paused'
  recordingSeconds,
  onStart,
  onPauseToggle,
  onStop,
  onCancel,
  description,
  onDescriptionChange,
  hasTranscript,
  onImproveText,
  isImproving,
}) {
  const [editingTranscript, setEditingTranscript] = useState(false);

  const isListening = recordingState === 'listening';
  const isPaused = recordingState === 'paused';
  const isActive = isListening || isPaused;

  return (
    <section
      aria-labelledby="voice-input-heading"
      className="space-y-5 rounded-[24px] border border-[#E8E0D4] bg-white p-5 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_16px_38px_-22px_rgba(30,26,22,0.12)] sm:p-6"
    >
      {/* Voice Studio Area */}
      <div className="jaali-pattern relative overflow-hidden rounded-[22px] border border-[#E7D8C3] bg-gradient-to-b from-[#FFFDF9] via-[#FAF3E8] to-[#F3E7D7] px-5 py-8 text-center sm:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#B8502C]/8 blur-3xl"
        />

        <div className="relative">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B8502C]">
            Speak in your language · {languageLabel} ({nativeLabel})
          </p>
          <h2
            id="voice-input-heading"
            className="mt-1 font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16]"
          >
            Tell us about your product
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[#52493F]">
            You can speak naturally. No need to know English or write a perfect description.
          </p>

          {/* Large Tactile Microphone Button */}
          <div className="relative mx-auto mt-7 flex h-28 w-28 items-center justify-center">
            {isListening && (
              <>
                <motion.span
                  aria-hidden="true"
                  initial={{ scale: 0.9, opacity: 0.55 }}
                  animate={{ scale: 1.55, opacity: 0 }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
                  className="pointer-events-none absolute inset-0 rounded-full bg-[#B8502C]/28"
                />
                <motion.span
                  aria-hidden="true"
                  initial={{ scale: 0.9, opacity: 0.4 }}
                  animate={{ scale: 1.32, opacity: 0 }}
                  transition={{
                    duration: 1.6,
                    delay: 0.4,
                    repeat: Infinity,
                    ease: 'easeOut',
                  }}
                  className="pointer-events-none absolute inset-0 rounded-full bg-[#B8502C]/22"
                />
              </>
            )}

            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={isActive ? onStop : onStart}
              aria-label={
                isListening
                  ? 'Stop listening and transcribe'
                  : isPaused
                  ? 'Finish voice recording'
                  : `Speak in ${languageLabel}`
              }
              className={cn(
                'relative z-10 flex h-20 w-20 items-center justify-center rounded-full shadow-[0_14px_30px_-10px_rgba(184,80,44,0.55)] transition-colors duration-200 cursor-pointer',
                isListening
                  ? 'bg-[#963E1F] text-white'
                  : isPaused
                  ? 'bg-[#A67B3E] text-white'
                  : 'bg-[#B8502C] text-white hover:bg-[#963E1F]'
              )}
            >
              {isActive ? (
                <Square className="h-7 w-7 fill-white" aria-hidden="true" />
              ) : (
                <Mic className="h-8 w-8" strokeWidth={1.9} aria-hidden="true" />
              )}
            </motion.button>
          </div>

          {/* Status Label */}
          <div className="mt-2 min-h-[26px]" aria-live="polite">
            <p
              className={cn(
                'text-sm font-semibold',
                isListening
                  ? 'text-[#B8502C]'
                  : isPaused
                  ? 'text-[#7D5B26]'
                  : 'text-[#1E1A16]'
              )}
            >
              {isListening
                ? 'Listening…'
                : isPaused
                ? 'Recording paused'
                : `Tap to speak in ${languageLabel}`}
            </p>
          </div>

          {/* Animated Waveform + Timer + Controls */}
          {isActive && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mx-auto mt-4 max-w-sm space-y-4 rounded-2xl border border-[#E5D5BE] bg-white/90 p-4 backdrop-blur-sm"
            >
              <div
                aria-hidden="true"
                className="flex h-10 items-center justify-center gap-1.5"
              >
                {WAVE_BARS.map((peak, index) => (
                  <motion.span
                    key={index}
                    animate={
                      isListening
                        ? { height: ['22%', `${Math.round(peak * 100)}%`, '28%'] }
                        : { height: '24%' }
                    }
                    transition={
                      isListening
                        ? {
                            duration: 0.72 + (index % 4) * 0.14,
                            repeat: Infinity,
                            ease: 'easeInOut',
                            delay: index * 0.05,
                          }
                        : { duration: 0.2 }
                    }
                    className={cn(
                      'w-1.5 rounded-full',
                      isListening ? 'bg-[#B8502C]' : 'bg-[#CBBBA0]'
                    )}
                  />
                ))}
              </div>

              <p className="font-mono text-sm font-semibold tracking-wider text-[#1E1A16]">
                {formatTimer(recordingSeconds)}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={onPauseToggle}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#D7CCB9] bg-white px-4 text-xs font-semibold text-[#1E1A16] transition hover:bg-[#FAF7F2] cursor-pointer"
                >
                  {isPaused ? (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Resume</span>
                    </>
                  ) : (
                    <>
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onStop}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#1F3B34] px-4 text-xs font-semibold text-white transition hover:bg-[#162B26] cursor-pointer"
                >
                  <Square className="h-3 w-3 fill-white" aria-hidden="true" />
                  <span>Done Speaking</span>
                </button>

                <button
                  type="button"
                  onClick={onCancel}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-[#7A6F62] transition hover:bg-[#F2ECE1] hover:text-[#963E1F] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Cancel</span>
                </button>
              </div>
            </motion.div>
          )}

          <p className="mt-4 text-[11px] text-[#7A6F62]">
            Demo simulation: after you tap the mic, sample {languageLabel} speech will appear below so you can review or edit it.
          </p>
        </div>
      </div>

      {/* Detected / Transcribed Text Card (with Edit button before generating) */}
      {hasTranscript && description.trim() && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-[#C5D8D0] bg-[#F2F7F5] p-4"
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F3B34]">
              <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
              What we heard ({languageLabel})
            </span>
            <button
              type="button"
              onClick={() => setEditingTranscript((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-full border border-[#C5D8D0] bg-white px-3 py-1 text-[11px] font-semibold text-[#1F3B34] transition hover:bg-[#E2ECE8] cursor-pointer"
            >
              <Pencil className="h-3 w-3" aria-hidden="true" />
              <span>{editingTranscript ? 'Done' : 'Edit'}</span>
            </button>
          </div>

          {editingTranscript ? (
            <textarea
              rows={3}
              value={description}
              onChange={(event) => onDescriptionChange(event.target.value)}
              aria-label="Edit transcribed text"
              className="w-full rounded-xl border border-[#C5D8D0] bg-white px-3 py-2 text-sm leading-relaxed text-[#1E1A16] focus:border-[#1F3B34] focus:outline-none"
            />
          ) : (
            <p className="text-[14.5px] leading-relaxed text-[#1E1A16]">
              “{description}”
            </p>
          )}
        </motion.div>
      )}

      {/* Text Input Alternative */}
      <div id="section-text-input">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="cataloger-description"
            className="text-[14px] font-semibold text-[#1E1A16]"
          >
            Prefer typing in {languageLabel}?
          </label>
          <span className="text-xs text-[#7A6F62]">
            {description.length} / 600 chars
          </span>
        </div>

        <textarea
          id="cataloger-description"
          rows={3}
          maxLength={600}
          value={description}
          onChange={(event) => onDescriptionChange(event.target.value)}
          placeholder={`Write in ${languageLabel} — e.g. what your product is, what it is made of, and how you made it…`}
          className="w-full resize-y rounded-2xl border border-[#E2D8C7] bg-[#FAF7F2]/60 px-4 py-3 text-[15px] leading-relaxed text-[#1E1A16] placeholder:text-[#9C9182] transition focus:border-[#B8502C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B8502C]/15"
        />

        {onImproveText && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onImproveText}
              disabled={isImproving}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-[#EBCAB9] bg-[#FCF4F0] px-4 text-xs font-semibold text-[#963E1F] transition hover:bg-[#F7E6DE] disabled:opacity-65 cursor-pointer"
            >
              {isImproving ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>Polishing…</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Try sample {languageLabel} note</span>
                </>
              )}
            </button>

            <span className="text-[11px] text-[#7A6F62]">
              No English needed — AI creates English &amp; Hindi
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
