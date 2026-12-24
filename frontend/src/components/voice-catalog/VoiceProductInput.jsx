import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Mic, RotateCcw, Sparkles } from 'lucide-react';
import { LanguageSelector } from './LanguageSelector';
import { VoiceRecordingState } from './VoiceRecordingState';
import { AITranslationProcessing } from './AITranslationProcessing';
import { ProfessionalProductOutput } from './ProfessionalProductOutput';
import { Button } from '../ui/Button';
import {
  getVoiceLanguage,
  saveDraftListing,
} from '../../data/voiceCatalogData';
import { createSpeechRecognizer, isSpeechRecognitionSupported } from '../../utils/speechToText';
import { buildDescriptionsFromFacts, extractStructuredFacts } from '../../utils/factExtractor';
import { useLanguage } from '../../hooks/useLanguage';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(/\/+$/, '');

/**
 * Signature Multilingual Voice-to-Professional English Product Details module.
 * IMPORTANT: UI language (`t(...)`) stays strictly independent from `langId`
 * (the Product Description / Voice Content Language).
 */
export function VoiceProductInput({
  initialLanguage = 'gu',
  onApplyToProduct,
  showPreviewLink = true,
}) {
  const { t } = useLanguage();
  const [langId, setLangId] = useState(initialLanguage);
  const [phase, setPhase] = useState('idle'); // 'idle' | 'recording' | 'captured' | 'processing' | 'done'
  const [seconds, setSeconds] = useState(0);
  const [variantIdx, setVariantIdx] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [activeStep, setActiveStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [englishOutput, setEnglishOutput] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [applied, setApplied] = useState(false);
  const [speechError, setSpeechError] = useState('');
  const [recordingStatus, setRecordingStatus] = useState('Ready');

  const autoStopRef = useRef(null);
  const processTimerRef = useRef(null);
  const recognizerRef = useRef(null);

  const language = getVoiceLanguage(langId);

  useEffect(() => {
    if (phase !== 'recording') return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [phase]);

  useEffect(() => {
    return () => {
      if (autoStopRef.current) clearTimeout(autoStopRef.current);
      if (processTimerRef.current) clearInterval(processTimerRef.current);
      try { recognizerRef.current?.abort(); } catch { /* ignore */ }
    };
  }, []);

  const clearTimers = () => {
    if (autoStopRef.current) {
      clearTimeout(autoStopRef.current);
      autoStopRef.current = null;
    }
    if (processTimerRef.current) {
      clearInterval(processTimerRef.current);
      processTimerRef.current = null;
    }
  };

  const finishRecording = () => {
    clearTimers();
    try { recognizerRef.current?.stop(); } catch { /* ignore */ }
    recognizerRef.current = null;
    setRecordingStatus('Processing');
    setPhase('captured');
    setApplied(false);
  };

  const handleStartRecording = () => {
    clearTimers();
    setSpeechError('');
    setTranscript('');
    setEnglishOutput(null);
    setSeconds(0);
    setPhase('recording');
    setRecordingStatus('Listening...');
    setApplied(false);
    if (!isSpeechRecognitionSupported()) {
      setSpeechError('Speech recognition is not available in this browser. Please type or paste the product description.');
      setRecordingStatus('Error');
      setPhase('idle');
      return;
    }
    const recognizer = createSpeechRecognizer({
      langId,
      onStart: () => setRecordingStatus('Listening...'),
      onInterim: () => {},
      onFinal: (chunk) => setTranscript((prev) => (prev ? `${prev} ${chunk}`.trim() : chunk)),
      onError: (err) => {
        setSpeechError(err.message);
        setRecordingStatus('Error');
        setPhase('captured');
      },
      onEnd: () => {
        recognizerRef.current = null;
        setRecordingStatus((prev) => (prev === 'Error' ? 'Error' : 'Completed'));
        setPhase((prev) => (prev === 'recording' ? 'captured' : prev));
      },
      timeoutMs: 60000,
    });
    if (!recognizer) return;
    recognizerRef.current = recognizer;
    try {
      recognizer.start();
      autoStopRef.current = setTimeout(() => finishRecording(), 60000);
    } catch {
      setSpeechError('Could not start the microphone. Check browser permission and try again.');
      setRecordingStatus('Error');
      setPhase('idle');
    }
  };

  const handleLanguageChange = (nextId) => {
    clearTimers();
    setLangId(nextId);
    setPhase('idle');
    setSeconds(0);
    setVariantIdx(0);
    setTranscript('');
    setEnglishOutput(null);
    setIsEditing(false);
    setApplied(false);
  };

  const handleRecordAgain = () => {
    handleStartRecording();
  };

  const runAIGeneration = async () => {
    const text = transcript.trim();
    if (!text) {
      setSpeechError('Speak or type a real product description before generating.');
      setRecordingStatus('Error');
      return;
    }
    setPhase('processing');
    setProgress(20);
    setActiveStep(1);
    setIsEditing(false);
    setApplied(false);
    setSpeechError('');
    setRecordingStatus('Processing');

    const facts = extractStructuredFacts(text, langId);
    let built = buildDescriptionsFromFacts(facts, variantIdx);
    setProgress(65);
    setActiveStep(2);

    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 18000);
      const statusResp = await fetch(`${API_BASE}/api/ai/status`, { signal: ctrl.signal });
      if (statusResp.ok) {
        const statusBody = await statusResp.json().catch(() => null);
        if (statusBody?.data?.geminiConfigured) {
          const resp = await fetch(`${API_BASE}/api/ai/catalog`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ transcript: text, sourceLanguage: langId }),
            signal: ctrl.signal,
          });
          const body = await resp.json().catch(() => null);
          if (resp.ok && body?.data?.englishDescription && body?.data?.hindiDescription) {
            built = {
              ...built,
              en: {
                ...built.en,
                title: body.data.englishTitle || built.en.title,
                description: body.data.englishDescription,
              },
              hi: {
                ...built.hi,
                title: body.data.hindiTitle || built.hi.title,
                description: body.data.hindiDescription,
              },
            };
          } else {
            setSpeechError('AI writing service was unavailable. The listing uses verified local facts instead.');
          }
        } else {
          setSpeechError('AI writing service is not configured. The listing uses verified local facts instead.');
        }
      }
      clearTimeout(timer);
    } catch {
      setSpeechError('AI writing timed out. The listing uses verified local facts instead.');
    }

    setEnglishOutput({
      title: built.en.title,
      description: built.en.description,
      highlights: built.en.highlights,
      materials: facts.material?.join(' · ') || '',
      technique: facts.craftTechnique || '',
      category: facts.category || '',
      keywords: facts.descriptionFacts || [],
      qualityScore: facts.descriptionFacts?.length ? 80 : 60,
    });
    setProgress(100);
    setActiveStep(4);
    setRecordingStatus('Completed');
    setPhase('done');
  };

  const persistDraftAndApply = () => {
    if (!englishOutput) return;
    const payload = {
      id: 'artisan-draft',
      langId,
      languageLabel: language.label,
      originalText: transcript,
      title: englishOutput.title,
      description: englishOutput.description,
      highlights: englishOutput.highlights,
      materials: englishOutput.materials,
      technique: englishOutput.technique,
      category: englishOutput.category,
      keywords: englishOutput.keywords,
      qualityScore: englishOutput.qualityScore,
    };
    saveDraftListing(payload);
    onApplyToProduct?.(payload);
    setApplied(true);
  };

  const handleRegenerate = () => {
    const nextVariant = (variantIdx + 1) % 3;
    setVariantIdx(nextVariant);
    runAIGeneration();
  };

  return (
    <section
      aria-labelledby="voice-product-heading"
      className="space-y-6 rounded-[26px] border border-[#E5D8C5] bg-gradient-to-br from-[#FFFFFF] via-[#FAF6F0] to-[#F4EDE2] p-5 shadow-[0_2px_12px_-2px_rgba(30,26,22,0.04),0_20px_48px_-24px_rgba(30,26,22,0.14)] sm:p-7"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B8502C]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {t('cataloger.voiceEyebrow')}
          </p>
          <h2
            id="voice-product-heading"
            className="mt-1.5 font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16] sm:text-[30px]"
          >
            {t('cataloger.voiceTitle')}
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#52493F] sm:text-[15px]">
            {t('cataloger.voiceSub')}
          </p>
        </div>

        <span className="rounded-full border border-[#C9DBD3] bg-[#F2F7F4] px-3 py-1 text-[11px] font-semibold text-[#1F3B34]">
          {t('cataloger.noEnglishBadge')}
        </span>
      </div>

      {/* Selector + Interactive Voice Area */}
      <div className="grid items-start gap-5 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          <LanguageSelector
            value={langId}
            onChange={handleLanguageChange}
            disabled={phase === 'recording' || phase === 'processing'}
          />

          <div className="rounded-2xl border border-[#EAE0D0] bg-white/80 p-4 text-xs leading-relaxed text-[#52493F]">
            <p className="font-semibold text-[#1E1A16]">{t('cataloger.howItWorksTitle')}</p>
            <p className="mt-1">
              {t('cataloger.howItWorksSteps')}
            </p>
          </div>
        </div>

        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {phase === 'idle' && (
              <motion.div
                key="voice-idle"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="flex flex-col items-center rounded-[24px] border border-dashed border-[#D7C4AC] bg-white px-5 py-8 text-center"
              >
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleStartRecording}
                  aria-label="Start Recording"
                  className="flex h-20 w-20 items-center justify-center rounded-full bg-[#B8502C] text-white shadow-[0_16px_34px_-12px_rgba(184,80,44,0.62)] transition hover:bg-[#963E1F] cursor-pointer"
                >
                  <Mic className="h-8 w-8" strokeWidth={1.75} aria-hidden="true" />
                </motion.button>

                <h3 className="mt-4 font-display text-xl font-medium text-[#1E1A16] sm:text-[22px]">
                  {language.promptHeading}
                </h3>
                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#52493F] sm:text-[13.5px]">
                  {language.promptSub}
                </p>

                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  leftIcon={Mic}
                  onClick={handleStartRecording}
                  className="mt-5"
                >
                  {t('cataloger.startRecording')}
                </Button>
                <p className="mt-2.5 text-[11px] text-[#7A6F62]">
                  Real microphone transcription · {recordingStatus}
                </p>
                {speechError && (
                  <p role="alert" className="mt-2 max-w-md rounded-xl border border-[#EBCAB9] bg-[#FCF4F0] px-3 py-2 text-xs text-[#963E1F]">
                    {speechError}
                  </p>
                )}
              </motion.div>
            )}

            {phase === 'recording' && (
              <VoiceRecordingState
                key="voice-recording"
                language={language}
                seconds={seconds}
                onStop={() => finishRecording(langId, variantIdx)}
              />
            )}

            {(phase === 'captured' || phase === 'processing' || phase === 'done') && (
              <motion.div
                key="voice-captured"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4 rounded-[24px] border border-[#E5DCCD] bg-white p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F3B34]">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>{language.capturedLabel}</span>
                  </span>
                  <span className="text-[11px] font-medium text-[#7A6F62]">
                    {language.label} · {language.native}
                  </span>
                </div>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-[#7A6F62]">
                    {t('cataloger.yourDescription')}
                  </span>
                  <textarea
                    rows={3}
                    value={transcript}
                    onChange={(e) => {
                      setTranscript(e.target.value);
                      setApplied(false);
                    }}
                    className="w-full rounded-2xl border border-[#DFD5C5] bg-[#FAF7F2] px-4 py-3 text-[14.5px] leading-relaxed text-[#1E1A16] focus:border-[#B8502C] focus:outline-none"
                  />
                </label>

                <div className="flex flex-wrap items-center gap-2.5">
                  <Button
                    type="button"
                    variant="primary"
                    size="md"
                    leftIcon={Sparkles}
                    onClick={() => runAIGeneration(variantIdx)}
                    disabled={phase === 'processing'}
                    className="flex-1 sm:flex-none"
                  >
                    {t('cataloger.generateDesc')}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    size="md"
                    leftIcon={RotateCcw}
                    onClick={handleRecordAgain}
                    disabled={phase === 'processing'}
                  >
                    {t('cataloger.recordAgain')}
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* AI Processing */}
      <AnimatePresence>
        {phase === 'processing' && (
          <AITranslationProcessing activeStep={activeStep} progress={progress} />
        )}
      </AnimatePresence>

      {/* Output Comparison */}
      <AnimatePresence>
        {phase === 'done' && englishOutput && (
          <ProfessionalProductOutput
            language={language}
            originalText={transcript}
            english={englishOutput}
            isEditing={isEditing}
            applied={applied}
            onToggleEdit={() => setIsEditing((prev) => !prev)}
            onChangeEnglish={(next) => {
              setEnglishOutput(next);
              setApplied(false);
            }}
            onRegenerate={handleRegenerate}
            onUseDescription={persistDraftAndApply}
            onPreviewListing={showPreviewLink ? persistDraftAndApply : undefined}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
