import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  Circle,
  Globe,
  Languages,
  Mic,
  PenLine,
  Pencil,
  Sparkles,
  Square,
} from 'lucide-react';
import { AIProcessingState } from '../common/AIProcessingState';
import { LanguageTabs } from '../cataloger/LanguageTabs';
import { FollowUpQuestions } from '../cataloger/FollowUpQuestions';
import {
  CATALOGER_LANGUAGES,
  CATALOGER_PROCESSING_STAGES,
} from '../../data/dummyData';
import { createSpeechRecognizer, isSpeechRecognitionSupported } from '../../utils/speechToText';
import { buildDescriptionsFromFacts, extractStructuredFacts } from '../../utils/factExtractor';
import { EDITORIAL_EASE } from '../common/MotionPrimitives';
import { cn } from '../../utils/cn';

const WAVE_BARS = [0.4, 0.85, 0.55, 1, 0.65, 0.9, 0.45, 0.78, 0.52, 0.7];

const INPUT_MODES = [
  {
    id: 'speak',
    label: 'Speak in my language',
    sub: 'Tap mic & talk naturally',
    icon: Mic,
    featured: true,
  },
  {
    id: 'type',
    label: 'Type in my language',
    sub: 'Write in Gujarati, Hindi, etc.',
    icon: PenLine,
    featured: true,
  },
  {
    id: 'english',
    label: 'English',
    sub: 'Enter details in English',
    icon: Globe,
    featured: false,
  },
];

/**
 * Primary multilingual entry experience for Add Product.
 * Lets artisans describe products without needing English, runs simulated
 * meaning-preserving AI processing, and auto-populates the product form.
 */
export function RegionalLanguageAssistant({
  onApplyToForm,
  dimensionsPresent,
  weightPresent,
}) {
  const [mode, setMode] = useState('speak'); // 'speak' | 'type' | 'english'
  const [selectedLangId, setSelectedLangId] = useState('gu');
  const [recording, setRecording] = useState(false);
  const [rawText, setRawText] = useState('');
  const [hasTranscript, setHasTranscript] = useState(false);
  const [editingTranscript, setEditingTranscript] = useState(false);

  // Processing state
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [stageIndex, setStageIndex] = useState(0);

  // Generated multilingual result
  const [resultTabs, setResultTabs] = useState(null);
  const [activeTab, setActiveTab] = useState('en');
  const [isEditingResult, setIsEditingResult] = useState(false);
  const [followUpAnswers, setFollowUpAnswers] = useState({});
  const [speechError, setSpeechError] = useState('');
  const [recordingStatus, setRecordingStatus] = useState('Ready');

  const autoStopRef = useRef(null);
  const processTimerRef = useRef(null);
  const recognizerRef = useRef(null);

  const activeLang =
    CATALOGER_LANGUAGES.find((l) => l.id === selectedLangId) || CATALOGER_LANGUAGES[0];

  useEffect(() => {
    return () => {
      if (autoStopRef.current) clearTimeout(autoStopRef.current);
      if (processTimerRef.current) clearInterval(processTimerRef.current);
      try { recognizerRef.current?.abort(); } catch { /* ignore */ }
    };
  }, []);

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setRecording(false);
    if (autoStopRef.current) clearTimeout(autoStopRef.current);
    if (nextMode === 'english') {
      setSelectedLangId('en');
    } else if (selectedLangId === 'en') {
      setSelectedLangId('gu');
    }
  };

  const handleSelectLanguage = (langId) => {
    setSelectedLangId(langId);
    setRecording(false);
    setHasTranscript(false);
    setRawText('');
    setResultTabs(null);
    if (autoStopRef.current) clearTimeout(autoStopRef.current);
    if (langId === 'en') setMode('english');
    else if (mode === 'english') setMode('speak');
  };

  const finishListening = () => {
    if (autoStopRef.current) clearTimeout(autoStopRef.current);
    try { recognizerRef.current?.stop(); } catch { /* ignore */ }
    recognizerRef.current = null;
    setRecording(false);
    setRecordingStatus('Processing');
  };

  const handleStartListening = () => {
    setSpeechError('');
    setRawText('');
    setHasTranscript(false);
    setResultTabs(null);
    setRecording(true);
    setEditingTranscript(false);
    setRecordingStatus('Listening...');
    if (autoStopRef.current) clearTimeout(autoStopRef.current);
    if (!isSpeechRecognitionSupported()) {
      setSpeechError('Speech recognition is not available in this browser.');
      setRecordingStatus('Error');
      setRecording(false);
      return;
    }
    const recognizer = createSpeechRecognizer({
      langId: selectedLangId,
      onStart: () => setRecordingStatus('Listening...'),
      onInterim: () => {},
      onFinal: (chunk) => {
        setRawText((prev) => (prev ? `${prev} ${chunk}`.trim() : chunk));
        setHasTranscript(true);
      },
      onError: (err) => {
        setSpeechError(err.message);
        setRecordingStatus('Error');
        setRecording(false);
      },
      onEnd: () => {
        recognizerRef.current = null;
        setRecording(false);
        setRecordingStatus((status) => (status === 'Error' ? 'Error' : 'Completed'));
      },
    });
    if (!recognizer) return;
    recognizerRef.current = recognizer;
    try {
      recognizer.start();
      autoStopRef.current = setTimeout(() => finishListening(), 60000);
    } catch {
      setSpeechError('Could not start the microphone. Check browser permissions.');
      setRecordingStatus('Error');
      setRecording(false);
    }
  };

  const handleGenerate = () => {
    if (isProcessing) return;
    const textToUse = rawText.trim();
    if (!textToUse) {
      setSpeechError('Speak or type what your product is first.');
      setHasTranscript(true);
      return;
    }

    setRecording(false);
    setIsProcessing(true);
    setProgress(10);
    setStageIndex(0);
    setSpeechError('');
    try {
      const facts = extractStructuredFacts(textToUse, selectedLangId);
      const built = buildDescriptionsFromFacts(facts, 0);
      setProgress(100);
      setStageIndex(CATALOGER_PROCESSING_STAGES.length - 1);
      setResultTabs({
        original: {
          title: facts.productName || '',
          description: textToUse,
          highlights: facts.descriptionFacts || [],
        },
        en: built.en,
        hi: built.hi,
      });
      setActiveTab('en');
      setIsEditingResult(false);
      onApplyToForm?.({
        name: facts.productName || built.en.title,
        category: facts.category || '',
        craftType: facts.craftTechnique || '',
        material: facts.material?.join(', ') || '',
        description: built.en.description,
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const hasDims = dimensionsPresent || Boolean((followUpAnswers.size || '').trim());
  const qualityScore = 82 + (hasDims ? 9 : 0) + (weightPresent ? 9 : 0);

  return (
    <section
      id="section-language-assistant"
      aria-labelledby="describe-mode-heading"
      className="scroll-mt-24 overflow-hidden rounded-[26px] border border-[#E5D5BE] bg-gradient-to-br from-[#FFFFFF] via-[#FCF8F1] to-[#F5ECDE] p-5 shadow-[0_2px_12px_-2px_rgba(30,26,22,0.04),0_18px_46px_-24px_rgba(184,80,44,0.16)] sm:p-7"
    >
      {/* Header */}
      <div className="mb-5">
        <p className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#B8502C]">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Easy Start · No English Needed
        </p>
        <h2
          id="describe-mode-heading"
          className="mt-1 font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16] sm:text-[26px]"
        >
          How would you like to describe your product?
        </h2>
        <p className="mt-1 text-sm text-[#52493F]">
          You can describe your product in your own language. AI will create your product description in English &amp; Hindi and fill out the form below automatically.
        </p>
      </div>

      {/* 3 Entry Mode Cards: Speak & Type in my language more prominent than English */}
      <div
        role="radiogroup"
        aria-label="Choose how to describe your product"
        className="grid gap-3 sm:grid-cols-12"
      >
        {INPUT_MODES.map((option) => {
          const Icon = option.icon;
          const active = mode === option.id;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => handleModeChange(option.id)}
              className={cn(
                'flex items-center gap-3.5 rounded-2xl border p-4 text-left transition-all duration-200 cursor-pointer',
                option.featured ? 'sm:col-span-5' : 'sm:col-span-2 sm:flex-col sm:justify-center sm:text-center sm:p-3',
                active
                  ? option.id === 'speak'
                    ? 'border-[#B8502C] bg-[#FCF4F0] shadow-[0_12px_26px_-14px_rgba(184,80,44,0.4)]'
                    : 'border-[#1F3B34] bg-[#F1F6F4] shadow-[0_12px_26px_-14px_rgba(31,59,52,0.3)]'
                  : 'border-[#E5DAC8] bg-white/85 hover:border-[#D7CCB9] hover:bg-white'
              )}
            >
              <span
                className={cn(
                  'flex shrink-0 items-center justify-center rounded-2xl transition-colors',
                  option.featured ? 'h-12 w-12' : 'h-10 w-10',
                  active
                    ? option.id === 'speak'
                      ? 'bg-[#B8502C] text-white'
                      : 'bg-[#1F3B34] text-white'
                    : 'bg-[#FAF7F2] text-[#52493F] border border-[#E8E0D4]'
                )}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold leading-tight text-[#1E1A16]">
                  {option.label}
                </p>
                {option.featured && (
                  <p className="mt-1 text-xs text-[#7A6F62]">{option.sub}</p>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* 10-Language Compact Selector */}
      {mode !== 'english' && (
        <div className="mt-5">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7A6F62]">
            Select your language ({activeLang.label} — {activeLang.native})
          </p>
          <div className="flex flex-wrap gap-2">
            {CATALOGER_LANGUAGES.filter((l) => l.id !== 'en').map((lang) => {
              const selected = selectedLangId === lang.id;
              return (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => handleSelectLanguage(lang.id)}
                  className={cn(
                    'min-h-[38px] rounded-full border px-3.5 text-xs font-semibold transition cursor-pointer',
                    selected
                      ? 'border-[#1E1A16] bg-[#1E1A16] text-white shadow-sm'
                      : 'border-[#E2D8C7] bg-white/90 text-[#52493F] hover:border-[#B8502C] hover:text-[#1E1A16]'
                  )}
                >
                  {lang.native}{' '}
                  <span className={selected ? 'text-white/75' : 'text-[#7A6F62]'}>
                    ({lang.label})
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Input / Processing / Output Area */}
      <div className="mt-5">
        <AnimatePresence mode="wait">
          {isProcessing ? (
            <AIProcessingState
              key="add-product-processing"
              title="Preparing your product details…"
              description={`Reading your ${activeLang.label} note and creating English & Hindi product content.`}
              stages={CATALOGER_PROCESSING_STAGES}
              progress={progress}
              stageIndex={stageIndex}
              tone="forest"
              icon={Languages}
            />
          ) : (
            <motion.div
              key="add-product-input"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
              className="space-y-4"
            >
              {/* Voice Mode */}
              {mode === 'speak' && (
                <div className="flex flex-col items-center justify-center rounded-[22px] border border-[#E7D8C3] bg-white/90 px-5 py-7 text-center">
                  <div className="relative flex h-24 w-24 items-center justify-center">
                    {recording && (
                      <>
                        <motion.span
                          aria-hidden="true"
                          initial={{ scale: 0.9, opacity: 0.5 }}
                          animate={{ scale: 1.5, opacity: 0 }}
                          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeOut' }}
                          className="pointer-events-none absolute inset-0 rounded-full bg-[#B8502C]/28"
                        />
                        <motion.span
                          aria-hidden="true"
                          initial={{ scale: 0.9, opacity: 0.35 }}
                          animate={{ scale: 1.3, opacity: 0 }}
                          transition={{ duration: 1.5, delay: 0.4, repeat: Infinity, ease: 'easeOut' }}
                          className="pointer-events-none absolute inset-0 rounded-full bg-[#B8502C]/22"
                        />
                      </>
                    )}
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      onClick={recording ? finishListening : handleStartListening}
                      aria-label={
                        recording
                          ? 'Stop listening'
                          : `Tap to speak in ${activeLang.label}`
                      }
                      className={cn(
                        'relative z-10 flex h-18 w-18 items-center justify-center rounded-full shadow-[0_12px_26px_-8px_rgba(184,80,44,0.55)] transition-colors cursor-pointer',
                        recording
                          ? 'bg-[#963E1F] text-white'
                          : 'bg-[#B8502C] text-white hover:bg-[#963E1F]'
                      )}
                    >
                      {recording ? (
                        <Square className="h-6 w-6 fill-white" aria-hidden="true" />
                      ) : (
                        <Mic className="h-7 w-7" aria-hidden="true" />
                      )}
                    </motion.button>
                  </div>

                  <p className="mt-2 text-sm font-semibold text-[#1E1A16]" aria-live="polite">
                    {recording
                      ? `Listening in ${activeLang.label}…`
                      : `Tap mic to speak in ${activeLang.label}`}
                  </p>

                  {recording ? (
                    <div className="mt-3 flex flex-col items-center gap-3">
                      <div aria-hidden="true" className="flex h-8 items-center gap-1.5">
                        {WAVE_BARS.map((peak, idx) => (
                          <motion.span
                            key={idx}
                            animate={{ height: ['22%', `${Math.round(peak * 100)}%`, '26%'] }}
                            transition={{
                              duration: 0.7 + (idx % 3) * 0.14,
                              repeat: Infinity,
                              ease: 'easeInOut',
                              delay: idx * 0.05,
                            }}
                            className="w-1.5 rounded-full bg-[#B8502C]"
                          />
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={finishListening}
                        className="rounded-full bg-[#1F3B34] px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
                      >
                        Done Speaking
                      </button>
                    </div>
                  ) : (
                    <p className="mt-1 text-xs text-[#7A6F62]">
                      Live microphone transcription — {recordingStatus}
                    </p>
                  )}
                  {speechError && (
                    <p role="alert" className="mt-2 rounded-xl border border-[#EBCAB9] bg-[#FCF4F0] px-3 py-2 text-xs text-[#963E1F]">
                      {speechError}
                    </p>
                  )}
                </div>
              )}

              {/* Detected / Transcribed Card */}
              {mode === 'speak' && hasTranscript && rawText && (
                <div className="rounded-2xl border border-[#C5D8D0] bg-[#F2F7F5] p-4">
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F3B34]">
                      <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                      Detected ({activeLang.label})
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditingTranscript((prev) => !prev)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#C5D8D0] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#1F3B34] cursor-pointer"
                    >
                      <Pencil className="h-3 w-3" aria-hidden="true" />
                      <span>{editingTranscript ? 'Done' : 'Edit'}</span>
                    </button>
                  </div>
                  {editingTranscript ? (
                    <textarea
                      rows={3}
                      value={rawText}
                      onChange={(event) => setRawText(event.target.value)}
                      className="w-full rounded-xl border border-[#C5D8D0] bg-white px-3 py-2 text-sm text-[#1E1A16] focus:border-[#1F3B34] focus:outline-none"
                    />
                  ) : (
                    <p className="text-sm leading-relaxed text-[#1E1A16]">“{rawText}”</p>
                  )}
                </div>
              )}

              {/* Type Mode */}
              {mode === 'type' && (
                <div className="space-y-2">
                  <label htmlFor="add-product-native-text" className="block text-xs font-semibold text-[#1E1A16]">
                    Describe your product in {activeLang.label} ({activeLang.native})
                  </label>
                  <textarea
                    id="add-product-native-text"
                    rows={3}
                    value={rawText}
                    onChange={(event) => {
                      setRawText(event.target.value);
                      setHasTranscript(true);
                    }}
                    placeholder={`Write naturally in ${activeLang.label} — e.g. what you made, material, and time spent…`}
                    className="w-full rounded-2xl border border-[#E2D8C7] bg-white px-4 py-3 text-[15px] leading-relaxed text-[#1E1A16] placeholder:text-[#9C9182] focus:border-[#B8502C] focus:outline-none focus:ring-2 focus:ring-[#B8502C]/15"
                  />
                </div>
              )}

              {/* Action CTA for Speak & Type modes */}
              {mode !== 'english' && (
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <p className="text-xs text-[#52493F]">
                    AI will fill your English form below without inventing missing facts.
                  </p>
                  <button
                    type="button"
                    onClick={handleGenerate}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#1E1A16] px-5 text-sm font-semibold text-[#FAF7F2] shadow-[0_10px_24px_-10px_rgba(30,26,22,0.45)] transition hover:bg-[#2F2821] cursor-pointer"
                  >
                    <Sparkles className="h-4 w-4 text-[#DFB97E]" aria-hidden="true" />
                    <span>Create Product Details with AI</span>
                  </button>
                </div>
              )}

              {mode === 'english' && (
                <div className="rounded-2xl border border-[#E8E0D4] bg-white/80 px-4 py-3 text-xs text-[#52493F]">
                  Fill in the product details directly in the form below. You can switch back to{' '}
                  <button
                    type="button"
                    onClick={() => handleModeChange('speak')}
                    className="font-semibold text-[#B8502C] hover:underline cursor-pointer"
                  >
                    Speak in my language
                  </button>{' '}
                  anytime.
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Generated Multilingual Tabs + Quality + Follow-up */}
      {resultTabs && !isProcessing && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 space-y-5 border-t border-[#E8DEC9] pt-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E2ECE8] px-3 py-1 text-xs font-semibold text-[#1F3B34]">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Form below auto-filled from your {activeLang.label} description
            </span>

            <button
              type="button"
              onClick={() => setIsEditingResult((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D7CCB9] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1E1A16] hover:border-[#B8502C] cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isEditingResult ? 'Done Editing' : 'Edit Versions'}</span>
            </button>
          </div>

          <LanguageTabs
            activeTab={activeTab}
            onChange={setActiveTab}
            originalLabel={activeLang.label}
          />

          <div className="rounded-2xl border border-[#E8E0D4] bg-white p-4 sm:p-5">
            {isEditingResult ? (
              <div className="space-y-3">
                <input
                  type="text"
                  value={resultTabs[activeTab].title}
                  onChange={(event) =>
                    setResultTabs((prev) => ({
                      ...prev,
                      [activeTab]: { ...prev[activeTab], title: event.target.value },
                    }))
                  }
                  className="min-h-[42px] w-full rounded-xl border border-[#D7CCB9] bg-[#FAF7F2] px-3 font-display text-lg font-medium text-[#1E1A16] focus:border-[#B8502C] focus:outline-none"
                />
                <textarea
                  rows={3}
                  value={resultTabs[activeTab].description}
                  onChange={(event) =>
                    setResultTabs((prev) => ({
                      ...prev,
                      [activeTab]: { ...prev[activeTab], description: event.target.value },
                    }))
                  }
                  className="w-full rounded-xl border border-[#D7CCB9] bg-[#FAF7F2] px-3 py-2 text-sm text-[#1E1A16] focus:border-[#B8502C] focus:outline-none"
                />
              </div>
            ) : (
              <div>
                <h3 className="font-display text-xl font-medium text-[#1E1A16]">
                  {resultTabs[activeTab].title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#52493F]">
                  {resultTabs[activeTab].description}
                </p>
              </div>
            )}
          </div>

          {/* Compact Catalog Quality Check */}
          <div className="rounded-2xl border border-[#E8E0D4] bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#1E1A16]">
                Catalog Quality
              </p>
              <span className="text-xs font-bold text-[#1F3B34]">{qualityScore}%</span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#EFE7DB]">
              <motion.div
                animate={{ width: `${qualityScore}%` }}
                transition={{ duration: 0.5 }}
                className="h-full rounded-full bg-gradient-to-r from-[#B8502C] via-[#B88B4A] to-[#1F3B34]"
              />
            </div>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px]">
              <span className="inline-flex items-center gap-1 text-[#1F3B34]">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Product type
              </span>
              <span className="inline-flex items-center gap-1 text-[#1F3B34]">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Material
              </span>
              <span className="inline-flex items-center gap-1 text-[#1F3B34]">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Craft method
              </span>
              <span className="inline-flex items-center gap-1 text-[#7D5B26]">
                {hasDims ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#1F3B34]" aria-hidden="true" />
                ) : (
                  <Circle className="h-3.5 w-3.5 text-[#B88B4A]" aria-hidden="true" />
                )}{' '}
                Dimensions
              </span>
              <span className="inline-flex items-center gap-1 text-[#7D5B26]">
                {weightPresent ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#1F3B34]" aria-hidden="true" />
                ) : (
                  <Circle className="h-3.5 w-3.5 text-[#B88B4A]" aria-hidden="true" />
                )}{' '}
                Weight
              </span>
            </div>
          </div>

          <FollowUpQuestions
            languageId={selectedLangId}
            languageLabel={activeLang.label}
            answers={followUpAnswers}
            onAnswerChange={(qId, val) =>
              setFollowUpAnswers((prev) => ({ ...prev, [qId]: val }))
            }
          />
        </motion.div>
      )}
    </section>
  );
}
