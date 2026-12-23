import { motion } from 'framer-motion';
import { Mic, Square } from 'lucide-react';

const WAVE_BARS = [0.35, 0.72, 1, 0.6, 0.9, 0.45, 0.85, 0.55, 0.95, 0.4, 0.78, 0.5];

function formatTimer(seconds) {
  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

/**
 * Animated recording state with circular pulse, live Listening badge,
 * recording timer, language label, waveform bars, and Stop Recording control.
 */
export function VoiceRecordingState({ language, seconds, onStop }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.25 }}
      className="flex flex-col items-center rounded-[24px] border border-[#EBCAB9] bg-gradient-to-b from-[#FCF5F0] to-white px-5 py-8 text-center"
    >
      {/* Animated Microphone Pulse */}
      <div className="relative flex h-24 w-24 items-center justify-center">
        <motion.span
          aria-hidden="true"
          animate={{ scale: [1, 1.42, 1], opacity: [0.45, 0, 0.45] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute inset-0 rounded-full bg-[#B8502C]/25"
        />
        <motion.span
          aria-hidden="true"
          animate={{ scale: [1, 1.24, 1], opacity: [0.6, 0.1, 0.6] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut', delay: 0.35 }}
          className="absolute inset-2 rounded-full bg-[#B8502C]/25"
        />
        <span className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full bg-[#B8502C] text-white shadow-[0_14px_30px_-10px_rgba(184,80,44,0.65)]">
          <Mic className="h-7 w-7" strokeWidth={1.8} aria-hidden="true" />
        </span>
      </div>

      {/* Live Status Row */}
      <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs font-semibold">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7E6DE] px-3 py-1 text-[#963E1F]">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#B8502C]" aria-hidden="true" />
          <span>Listening...</span>
        </span>
        <span className="font-mono text-sm font-semibold text-[#1E1A16]">
          {formatTimer(seconds)}
        </span>
        <span className="text-[#52493F]">
          {language.label} · {language.native}
        </span>
      </div>

      <p className="mt-3 font-display text-lg font-medium text-[#1E1A16]">
        {language.listeningLabel}
      </p>

      {/* Animated Waveform */}
      <div
        aria-hidden="true"
        className="mt-5 flex h-10 items-center justify-center gap-1.5"
      >
        {WAVE_BARS.map((peak, idx) => (
          <motion.span
            key={idx}
            animate={{ scaleY: [0.28, peak, 0.34, peak * 0.8, 0.28] }}
            transition={{
              duration: 1.05 + (idx % 3) * 0.18,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: idx * 0.06,
            }}
            style={{ originY: 0.5 }}
            className="h-8 w-1 rounded-full bg-gradient-to-b from-[#B8502C] to-[#D48D5E]"
          />
        ))}
      </div>

      <button
        type="button"
        onClick={onStop}
        className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#1E1A16] px-6 text-sm font-semibold text-[#FAF7F2] transition hover:bg-[#332B24] cursor-pointer"
      >
        <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
        <span>Stop Recording</span>
      </button>

      <p className="mt-3 text-[11px] text-[#7A6F62]">
        Simulated microphone capture — auto-completes shortly with demo speech.
      </p>
    </motion.div>
  );
}
