import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Edit3,
  Globe,
  Loader2,
  Mic,
  MicOff,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { LanguageSelector } from './LanguageSelector';
import { Button } from '../ui/Button';
import { CATALOGER_LANGUAGES } from '../../data/dummyData';
import {
  createSpeechRecognizer,
  isSpeechRecognitionSupported,
} from '../../utils/speechToText';
import {
  buildDescriptionsFromFacts,
  extractMaterialsFromText,
  extractStructuredFacts,
  formatLanguageLabel,
  formatMaterialValue,
} from '../../utils/factExtractor';
import { useAuth } from '../../context/AuthContext';
import { saveAiCatalogRecord } from '../../services/supabaseData';
import { cn } from '../../utils/cn';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(/\/+$/, '');

/**
 * Shared meaning-preserving Auto-Cataloger workspace.
 * Used standalone at `/auto-cataloger` and embedded as Step 3 inside `/add-product`.
 */
export function AutoCatalogerWorkspace({
  embedded = false,
  previewImage = null,
  initialDraft = null,
  onStateChange = null,
  onConfirm = null,
  onBack = null,
  confirmLabel = 'Continue to Product Details',
}) {
  const { user, isAuthenticated } = useAuth();

  const [selectedLangId, setSelectedLangId] = useState(initialDraft?.sourceLanguage || 'gu');
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [rawTranscript, setRawTranscript] = useState(initialDraft?.rawTranscript || '');
  const [speechError, setSpeechError] = useState('');
  const [recordingStatus, setRecordingStatus] = useState(
    initialDraft?.rawTranscript ? 'Completed' : 'Ready'
  );

  const [aiStatus, setAiStatus] = useState({ checked: false, geminiConfigured: false, geminiModel: null });
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractionMode, setExtractionMode] = useState(initialDraft?.extractionMode || '');
  const [aiNotice, setAiNotice] = useState('');

  const [facts, setFacts] = useState(initialDraft?.facts || null);
  const [materialSource, setMaterialSource] = useState(() =>
    initialDraft?.facts?.material?.length ? 'detected' : ''
  ); // '' | 'detected' | 'manual'
  const [output, setOutput] = useState(initialDraft?.output || null);
  const [styleVariant, setStyleVariant] = useState(0);
  const [activeTab, setActiveTab] = useState('en');
  const [isEditing, setIsEditing] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  const recognizerRef = useRef(null);
  const speechSupported = isSpeechRecognitionSupported();
  const selectedLanguage =
    CATALOGER_LANGUAGES.find((item) => item.id === selectedLangId) || CATALOGER_LANGUAGES[0];

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/ai/status`)
      .then((r) => (r.ok ? r.json() : null))
      .then((body) => {
        if (!active || !body?.data) return;
        setAiStatus({
          checked: true,
          geminiConfigured: Boolean(body.data.geminiConfigured),
          geminiModel: body.data.geminiModel || null,
        });
      })
      .catch(() => {
        if (active) setAiStatus({ checked: true, geminiConfigured: false, geminiModel: null });
      });
    return () => {
      active = false;
      try {
        recognizerRef.current?.abort();
      } catch {
        // ignore
      }
    };
  }, []);

  useEffect(() => {
    if (!embedded || !onStateChange) return;
    onStateChange({
      sourceLanguage: selectedLangId,
      rawTranscript,
      facts,
      output,
      extractionMode,
    });
  }, [embedded, selectedLangId, rawTranscript, facts, output, extractionMode]); // eslint-disable-line react-hooks/exhaustive-deps

  const stopListening = () => {
    try {
      if (recognizerRef.current) {
        clearTimeout(recognizerRef.current._kalasangamTimeout);
        recognizerRef.current.stop();
      }
    } catch {
      // ignore
    }
    recognizerRef.current = null;
    setIsListening(false);
    setInterimText('');
    setRecordingStatus((prev) => (prev === 'Listening...' ? 'Completed' : prev));
  };

  const startListening = () => {
    setSpeechError('');
    setSaveMessage('');
    setInterimText('');
    // Always clear previous transcript so stale text is never reused as current speech.
    setRawTranscript('');
    setFacts(null);
    setMaterialSource('');
    setOutput(null);
    setRecordingStatus('Listening...');

    const rec = createSpeechRecognizer({
      langId: selectedLangId,
      onStart: () => setRecordingStatus('Listening...'),
      onInterim: (text) => setInterimText(text),
      onFinal: (chunk) => {
        setRawTranscript((prev) => (prev ? `${prev} ${chunk}`.trim() : chunk));
      },
      onError: (err) => {
        setSpeechError(err.message);
        setIsListening(false);
        setInterimText('');
        setRecordingStatus('Error');
      },
      onEnd: () => {
        setIsListening(false);
        setInterimText('');
        setRecordingStatus((status) => (status === 'Error' ? 'Error' : 'Completed'));
      },
    });
    if (!rec) return;
    recognizerRef.current = rec;
    try {
      rec.start();
      setIsListening(true);
    } catch {
      setSpeechError('Could not start microphone. Check browser permissions or type below.');
      setIsListening(false);
      setRecordingStatus('Error');
    }
  };

  const runLocalExtraction = (text, notice = '') => {
    const extracted = extractStructuredFacts(text, selectedLangId);
    const built = buildDescriptionsFromFacts(extracted, 0);
    setFacts(extracted);
    setMaterialSource(extracted.material?.length ? 'detected' : '');
    setOutput(built);
    setExtractionMode('local');
    setAiNotice(notice);
    setStyleVariant(0);
    setIsEditing(false);
    setActiveTab('en');
  };

  const handleExtractAndGenerate = async ({ forceLocal = false } = {}) => {
    const text = rawTranscript.trim();
    if (!text) {
      setSpeechError('Speak or type what your product is first — we never invent fake demo text.');
      return;
    }
    stopListening();
    setSpeechError('');
    setSaveMessage('');
    setAiNotice('');

    if (forceLocal || !aiStatus.geminiConfigured) {
      const notice = aiStatus.geminiConfigured
        ? 'Using local fact-locked extraction.'
        : 'Gemini API is not configured on the backend — your transcript was preserved and extracted using local deterministic rules (zero invented facts).';
      runLocalExtraction(text, notice);
      return;
    }

    setIsExtracting(true);
    let timer;
    try {
      const ctrl = new AbortController();
      timer = setTimeout(() => ctrl.abort(), 20000);
      const resp = await fetch(`${API_BASE}/api/ai/catalog`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript: text, sourceLanguage: selectedLangId }),
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      const body = await resp.json().catch(() => ({}));
      if (!resp.ok || !body?.data) {
        setAiNotice(
          body?.message ||
            'Gemini API is unavailable right now. Your transcript is preserved below — you can retry or use local fact extraction.'
        );
        return;
      }

      const mappedFacts = extractStructuredFacts(text, selectedLangId);
      let built = buildDescriptionsFromFacts(mappedFacts, 0);
      const d = body.data;
      const returnedFacts = Array.isArray(d?.descriptionFacts)
        ? d.descriptionFacts.map((item) => String(item).trim().toLowerCase()).filter(Boolean)
        : [];
      const lockedFacts = mappedFacts.descriptionFacts
        .map((item) => String(item).trim().toLowerCase());
      const factsAreMatched =
        String(d?.rawTranscript || text).trim() === text &&
        lockedFacts.length === returnedFacts.length &&
        lockedFacts.every((item) => returnedFacts.includes(item));

      if (factsAreMatched && d?.englishDescription && d?.hindiDescription) {
        built = {
          ...built,
          en: {
            title: d.englishTitle || built.en.title,
            description: d.englishDescription,
            highlights: built.en.highlights,
          },
          hi: {
            title: d.hindiTitle || built.hi.title,
            description: d.hindiDescription,
            highlights: built.hi.highlights,
          },
        };
        setAiNotice('Gemini rewrote the listing; every fact was verified against the preserved transcript.');
      } else {
        setAiNotice('Gemini response did not pass fact verification, so the listing uses the local fact-locked rewrite.');
      }
      setFacts(mappedFacts);
      setMaterialSource(mappedFacts.material?.length ? 'detected' : '');
      setOutput(built);
      setExtractionMode('gemini');
      setStyleVariant(0);
      setIsEditing(false);
      setActiveTab('en');
    } catch {
      setAiNotice(
        'Gemini API timed out or is unreachable. Your transcript is preserved below — retry or use local fact extraction.'
      );
    } finally {
      if (timer) clearTimeout(timer);
      setIsExtracting(false);
    }
  };

  const handleRegenerateStyle = () => {
    if (!facts) return;
    const nextVariant = (styleVariant + 1) % 3;
    const built = buildDescriptionsFromFacts(facts, nextVariant);
    setStyleVariant(nextVariant);
    setOutput(built);
    setSaveMessage('Writing style refreshed using the exact same locked facts.');
  };

  const handleOutputEdit = (field, value) => {
    setOutput((prev) =>
      prev
        ? {
            ...prev,
            [activeTab]: { ...prev[activeTab], [field]: value },
          }
        : prev
    );
    // Sync newly typed materials from edited description unless artisan manually overrode Material
    if (field === 'description' && materialSource !== 'manual') {
      const detected = extractMaterialsFromText(value);
      if (detected.material.length > 0) {
        setFacts((prev) => {
          if (!prev) return prev;
          const prevFormatted = formatMaterialValue(prev.material);
          if (prevFormatted === detected.formatted) return prev;
          const nextFacts = (prev.descriptionFacts || []).filter(
            (item) => !/^Material:/i.test(item)
          );
          nextFacts.push(`Material: ${detected.formatted}`);
          return {
            ...prev,
            material: detected.material,
            materialHi: detected.materialHi,
            descriptionFacts: nextFacts,
          };
        });
        setMaterialSource('detected');
      }
    }
    setSaveMessage('');
  };

  const handleManualMaterialChange = (rawVal) => {
    const trimmed = String(rawVal || '');
    const items = trimmed
      .split(/[,/]/)
      .map((s) => s.trim())
      .filter(Boolean);
    setFacts((prev) => {
      if (!prev) return prev;
      const nextFacts = (prev.descriptionFacts || []).filter(
        (item) => !/^Material:/i.test(item)
      );
      if (items.length > 0) {
        nextFacts.push(`Material: ${trimmed.trim()}`);
      }
      return {
        ...prev,
        material: items,
        descriptionFacts: nextFacts,
      };
    });
    setMaterialSource(trimmed.trim() ? 'manual' : '');
    setSaveMessage('');
  };

  const handleConfirm = async () => {
    setIsEditing(false);
    if (isAuthenticated && user?.id && facts && output) {
      try {
        await saveAiCatalogRecord(user.id, {
          sourceLanguage: selectedLangId,
          rawTranscript: rawTranscript.trim(),
          extractedFacts: facts || {},
          generatedOutputs: output || {},
          englishTitle: output?.en?.title || null,
          englishDescription: output?.en?.description || null,
          hindiTitle: output?.hi?.title || null,
          hindiDescription: output?.hi?.description || null,
          keywords: output?.keywords || [],
          status: 'draft',
        });
        if (!embedded) setSaveMessage('Approved facts & listing saved to KalaBackend.');
      } catch (err) {
        if (!embedded) setSaveMessage(err?.message || 'Could not save to database.');
      }
    } else if (!embedded) {
      setSaveMessage('Approved facts & listing ready (sign in to persist to Supabase).');
    }

    if (embedded && onConfirm) {
      onConfirm({
        sourceLanguage: selectedLangId,
        rawTranscript: rawTranscript.trim(),
        facts,
        output,
        extractionMode,
      });
    }
  };

  const activeContent = output?.[activeTab] || null;
  const factRows = facts
    ? [
        ['Product', facts.productTypeEn || facts.productName || '—'],
        ['Category', facts.category || '—'],
        ['Subcategory', facts.subcategory || '—'],
        ['Material', facts.material?.length ? formatMaterialValue(facts.material) : '—'],
        ['Craft / Technique', facts.craftTechnique || '—'],
        ['Origin', facts.origin || '—'],
        ['Region', facts.artisanRegion || '—'],
        ['Production Time', facts.productionTime || '—'],
        ['Price', facts.price !== null && facts.price !== undefined ? `₹${Number(facts.price).toLocaleString('en-IN')}` : '—'],
        ['Color', facts.color?.length ? facts.color.join(', ') : '—'],
        ['Dimensions', facts.dimensions || '—'],
        ['Weight', facts.weight || '—'],
        ['MOQ', facts.minimumOrderQuantity !== null && facts.minimumOrderQuantity !== undefined ? String(facts.minimumOrderQuantity) : '—'],
        ['Stock', facts.stock !== null && facts.stock !== undefined ? String(facts.stock) : '—'],
      ]
    : [];

  return (
    <div className="space-y-5">
      {/* Status Badge + Optional Product Preview Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {aiStatus.checked && (
            <span
              className={cn(
                'rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold',
                aiStatus.geminiConfigured
                  ? 'bg-[#E2ECE8] text-[#1F3B34]'
                  : 'bg-[#F4EBD9] text-[#7D5B26]'
              )}
            >
              {aiStatus.geminiConfigured
                ? `Gemini Live (${aiStatus.geminiModel || 'API'})`
                : 'Gemini API Not Configured · Local Extractor Ready'}
            </span>
          )}
        </div>

        {embedded && previewImage?.url && (
          <div className="flex items-center gap-2.5 rounded-2xl border border-[#E8E0D4] bg-white px-3 py-2">
            <img
              src={previewImage.url}
              alt={previewImage.name || 'Product photo'}
              className="h-10 w-10 rounded-xl bg-[#F2ECE1] object-contain"
            />
            <div className="text-xs">
              <p className="font-semibold text-[#1E1A16]">Active product photo</p>
              <p className="text-[11px] text-[#7A6F62]">
                {previewImage.isStudioProcessed ? 'AI Studio Processed' : 'Original Image'}
              </p>
            </div>
          </div>
        )}
      </div>

      <LanguageSelector
        selectedId={selectedLangId}
        onSelect={(id) => {
          stopListening();
          setSelectedLangId(id);
          setSpeechError('');
        }}
      />

      {aiNotice && (
        <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EFE3CC] bg-[#FCF8F0] px-4 py-3 text-xs text-[#7D5B26]">
          <span>{aiNotice}</span>
          {!facts && rawTranscript.trim() && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleExtractAndGenerate({ forceLocal: true })}
            >
              Extract Locally (No AI)
            </Button>
          )}
        </div>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <section className="space-y-4 rounded-[24px] border border-[#E8E0D4] bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B8502C]">
                  Speak or Type
                </p>
                <h3 className="mt-0.5 font-display text-xl font-medium text-[#1E1A16]">
                  What We Heard
                </h3>
              </div>
              <span className="rounded-full bg-[#FAF3E8] px-3 py-1 text-[11px] font-semibold text-[#7D5B26]">
                {selectedLanguage.label} · {selectedLanguage.native}
              </span>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {!isListening ? (
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  leftIcon={Mic}
                  onClick={startListening}
                  className="flex-1"
                >
                  Start Recording
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  leftIcon={MicOff}
                  onClick={stopListening}
                  className="flex-1 border-[#B8502C] bg-[#FCF4F0] text-[#963E1F]"
                >
                  Listening… Stop
                </Button>
              )}
              <Button
                type="button"
                variant="ghost"
                size="md"
                onClick={() => {
                  stopListening();
                  setRawTranscript('');
                  setFacts(null);
                  setMaterialSource('');
                  setOutput(null);
                  setSpeechError('');
                  setAiNotice('');
                  setSaveMessage('');
                  setRecordingStatus('Ready');
                }}
              >
                Clear
              </Button>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[#EFE8DC] bg-[#FAF7F2] px-3.5 py-2 text-xs">
              <span className="font-semibold text-[#7A6F62]">Recording status</span>
              <span aria-live="polite" className={cn('font-semibold', recordingStatus === 'Error' ? 'text-[#963E1F]' : 'text-[#1F3B34]')}>
                {recordingStatus}
              </span>
            </div>

            {!speechSupported && (
              <p className="rounded-xl border border-[#EFE3CC] bg-[#FCF8F0] px-3.5 py-2 text-xs text-[#7D5B26]">
                Browser speech recognition is unavailable here — type or paste what the artisan said below. No fake audio transcript will be injected.
              </p>
            )}

            {speechError && (
              <div role="alert" className="flex items-start gap-2 rounded-xl border border-[#EBCAB9] bg-[#FCF4F0] px-3.5 py-2.5 text-xs text-[#963E1F]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{speechError}</span>
              </div>
            )}

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-[#1E1A16]">
                Raw Transcript (from current recording or typing)
              </span>
              <textarea
                rows={5}
                value={rawTranscript}
                onChange={(e) => {
                  setRawTranscript(e.target.value);
                  setSaveMessage('');
                }}
                placeholder="Example: આ હાથથી બનાવેલી કચ્છી કઢાઈની બેગ છે. અથવા Speak in Gujarati, Hindi, or English."
                className="w-full rounded-2xl border border-[#D7CCB9] bg-[#FAF7F2] px-4 py-3 text-sm leading-relaxed text-[#1E1A16] focus:border-[#B8502C] focus:bg-white focus:outline-none"
              />
            </label>

            {interimText && (
              <p className="rounded-xl bg-[#F2F7F4] px-3 py-2 text-xs italic text-[#1F3B34]">
                Hearing live: {interimText}
              </p>
            )}

            <Button
              type="button"
              variant="primary"
              size="lg"
              disabled={isExtracting}
              leftIcon={isExtracting ? Loader2 : Sparkles}
              onClick={() => handleExtractAndGenerate()}
              className="w-full"
            >
              {isExtracting
                ? 'Generating product catalog...'
                : aiStatus.geminiConfigured
                  ? 'Generate Catalog with Gemini'
                  : 'Extract Facts & Build Catalog'}
            </Button>
          </section>
        </div>

        <div className="space-y-4 lg:col-span-7">
          {!facts || !output ? (
            <section className="rounded-[24px] border border-dashed border-[#D7CCB9] bg-white p-10 text-center">
              <Globe className="mx-auto h-10 w-10 text-[#B8A992]" aria-hidden="true" />
              <h3 className="mt-4 font-display text-xl font-medium text-[#1E1A16]">
                Describe your product naturally
              </h3>
              <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#7A6F62]">
                We preserve your exact raw transcript, extract only the facts you actually state, and generate matching English &amp; Hindi listings without inventing claims.
              </p>
            </section>
          ) : (
            <>
              <section className="space-y-4 rounded-[24px] border border-[#E8E0D4] bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1F3B34]">
                      Product Information ({extractionMode === 'gemini' ? 'Gemini API' : 'Local Fact Extractor'})
                    </p>
                    <h3 className="mt-0.5 font-display text-xl font-medium text-[#1E1A16]">
                      {facts.productName || 'Review extracted facts'}
                    </h3>
                  </div>
                  <span className="rounded-full bg-[#E2ECE8] px-3 py-1 text-[11px] font-semibold text-[#1F3B34]">
                    Detected: {formatLanguageLabel(facts.sourceLanguage)}
                  </span>
                </div>

                <div className="rounded-2xl border border-[#EFE8DC] bg-[#FAF7F2] px-4 py-3 text-xs">
                  <p className="font-semibold uppercase tracking-[0.1em] text-[#7A6F62]">
                    What We Heard (Preserved)
                  </p>
                  <p className="mt-1 text-sm text-[#1E1A16]">“{facts.rawTranscript}”</p>
                </div>

                <dl className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-3">
                  {factRows.map(([label, val]) => {
                    if (label === 'Material') {
                      const matDisplay = facts.material?.length
                        ? formatMaterialValue(facts.material)
                        : '';
                      return (
                        <div
                          key={label}
                          className="rounded-xl border border-[#EFE8DC] bg-white px-3 py-2 text-xs"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <dt className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#7A6F62]">
                              Material
                            </dt>
                            {materialSource === 'detected' && (
                              <span className="rounded-full bg-[#E2ECE8] px-1.5 py-0.5 text-[9.5px] font-semibold text-[#1F3B34]">
                                AI Detected
                              </span>
                            )}
                            {materialSource === 'manual' && (
                              <span className="rounded-full bg-[#F4EBD9] px-1.5 py-0.5 text-[9.5px] font-semibold text-[#7D5B26]">
                                Edited
                              </span>
                            )}
                          </div>
                          <dd className="mt-1">
                            <input
                              type="text"
                              aria-label="Detected product material"
                              value={matDisplay}
                              onChange={(e) => handleManualMaterialChange(e.target.value)}
                              placeholder="Enter material manually"
                              className="w-full rounded-lg border border-[#E2D8C7] bg-[#FAF7F2]/60 px-2 py-1 text-xs font-semibold text-[#1E1A16] placeholder:font-normal placeholder:text-[#A79B8A] focus:border-[#B8502C] focus:bg-white focus:outline-none"
                            />
                          </dd>
                        </div>
                      );
                    }
                    return (
                      <div
                        key={label}
                        className="rounded-xl border border-[#EFE8DC] bg-white px-3 py-2 text-xs"
                      >
                        <dt className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#7A6F62]">
                          {label}
                        </dt>
                        <dd className={cn('mt-0.5 font-semibold', val === '—' ? 'text-[#B5A998]' : 'text-[#1E1A16]')}>
                          {val}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              </section>

              <section className="space-y-4 rounded-[24px] border border-[#E8E0D4] bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex rounded-full border border-[#E2D8C7] bg-[#FAF7F2] p-1">
                    {[
                      { id: 'en', label: 'English' },
                      { id: 'hi', label: 'हिन्दी (Hindi)' },
                      { id: 'original', label: 'Original Transcript' },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={cn(
                          'rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer',
                          activeTab === tab.id
                            ? 'bg-[#1E1A16] text-white'
                            : 'text-[#52493F] hover:text-[#1E1A16]'
                        )}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      leftIcon={Edit3}
                      onClick={() => setIsEditing((p) => !p)}
                    >
                      {isEditing ? 'Done Editing' : 'Edit'}
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      leftIcon={RefreshCw}
                      onClick={handleRegenerateStyle}
                    >
                      Regenerate Style
                    </Button>
                  </div>
                </div>

                {activeContent && (
                  <div className="space-y-3 rounded-2xl border border-[#EFE8DC] bg-[#FBF8F3] p-4">
                    {isEditing ? (
                      <>
                        <input
                          type="text"
                          value={activeContent.title}
                          onChange={(e) => handleOutputEdit('title', e.target.value)}
                          className="w-full rounded-xl border border-[#D7CCB9] bg-white px-3 py-2 font-display text-xl font-medium text-[#1E1A16]"
                        />
                        <textarea
                          rows={4}
                          value={activeContent.description}
                          onChange={(e) => handleOutputEdit('description', e.target.value)}
                          className="w-full rounded-xl border border-[#D7CCB9] bg-white px-3 py-2 text-sm text-[#1E1A16]"
                        />
                      </>
                    ) : (
                      <>
                        <h4 className="font-display text-2xl font-medium text-[#1E1A16]">
                          {activeContent.title}
                        </h4>
                        <p className="text-sm leading-relaxed text-[#52493F]">
                          {activeContent.description}
                        </p>
                      </>
                    )}

                    {activeContent.highlights?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {activeContent.highlights.map((h) => (
                          <span
                            key={h}
                            className="rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-[#1E1A16] ring-1 ring-[#E8E0D4]"
                          >
                            {h}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {saveMessage && (
                  <p role="status" className="rounded-xl bg-[#E2ECE8] px-3.5 py-2 text-xs font-semibold text-[#1F3B34]">
                    {saveMessage}
                  </p>
                )}

                {!embedded && (
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    <Button
                      type="button"
                      variant="primary"
                      size="md"
                      leftIcon={Check}
                      onClick={handleConfirm}
                    >
                      Accept &amp; Save
                    </Button>
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </div>

      {/* Embedded Navigation Footer */}
      {embedded && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] border border-[#E8E0D4] bg-white px-5 py-4">
          <Button type="button" variant="ghost" size="md" leftIcon={ArrowLeft} onClick={onBack}>
            Back to Image Studio
          </Button>
          <Button
            type="button"
            variant="primary"
            size="md"
            rightIcon={ArrowRight}
            disabled={!facts || !output || isExtracting}
            onClick={handleConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
