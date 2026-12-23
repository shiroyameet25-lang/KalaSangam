import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Edit3,
  Globe,
  Loader2,
  Mic,
  MicOff,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { LanguageSelector } from '../components/cataloger/LanguageSelector';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { Button } from '../components/ui/Button';
import { CATALOGER_LANGUAGES } from '../data/dummyData';
import {
  createSpeechRecognizer,
  isSpeechRecognitionSupported,
} from '../utils/speechToText';
import {
  buildDescriptionsFromFacts,
  extractStructuredFacts,
  formatLanguageLabel,
} from '../utils/factExtractor';
import { FadeUp } from '../components/common/MotionPrimitives';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLanguage } from '../hooks/useLanguage';
import { useAuth } from '../context/AuthContext';
import { saveAiCatalogRecord } from '../services/supabaseData';
import { cn } from '../utils/cn';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(/\/+$/, '');

export function AutoCataloger() {
  useDocumentTitle('AI Auto-Cataloger');
  const { t } = useLanguage();
  const { user, isAuthenticated } = useAuth();

  const [selectedLangId, setSelectedLangId] = useState('gu');
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [rawTranscript, setRawTranscript] = useState('');
  const [speechError, setSpeechError] = useState('');

  const [aiStatus, setAiStatus] = useState({ checked: false, geminiConfigured: false, geminiModel: null });
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractionMode, setExtractionMode] = useState(''); // 'gemini' | 'local'
  const [aiNotice, setAiNotice] = useState('');

  const [facts, setFacts] = useState(null);
  const [output, setOutput] = useState(null);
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

  const stopListening = () => {
    try {
      recognizerRef.current?.stop();
    } catch {
      // ignore
    }
    recognizerRef.current = null;
    setIsListening(false);
    setInterimText('');
  };

  const startListening = () => {
    setSpeechError('');
    setSaveMessage('');
    const rec = createSpeechRecognizer({
      langId: selectedLangId,
      onInterim: (text) => setInterimText(text),
      onFinal: (chunk) => {
        setRawTranscript((prev) => (prev ? `${prev} ${chunk}` : chunk));
      },
      onError: (err) => {
        setSpeechError(err.message);
        setIsListening(false);
        setInterimText('');
      },
      onEnd: () => {
        setIsListening(false);
        setInterimText('');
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
    }
  };

  const runLocalExtraction = (text, notice = '') => {
    const extracted = extractStructuredFacts(text, selectedLangId);
    const built = buildDescriptionsFromFacts(extracted, 0);
    setFacts(extracted);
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
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 20000);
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

      const d = body.data;
      const mappedFacts = {
        rawTranscript: d.rawTranscript || text,
        sourceLanguage: d.sourceLanguage || selectedLangId,
        productName: d.productName || null,
        productTypeEn: d.productName || null,
        category: d.category || null,
        subcategory: d.subcategory || null,
        material: Array.isArray(d.material) ? d.material : d.material ? [d.material] : [],
        craftTechnique: d.craftTechnique || null,
        color: Array.isArray(d.color) ? d.color : d.color ? [d.color] : [],
        dimensions: d.dimensions || null,
        weight: d.weight || null,
        origin: d.origin || null,
        artisanRegion: d.artisanRegion || null,
        productionTime: d.productionTime || null,
        price: d.price ?? null,
        minimumOrderQuantity: d.MOQ ?? null,
        stock: d.stock ?? null,
        customization: d.customization || null,
        careInstructions: d.careInstructions || null,
      };
      const built = {
        en: {
          title: d.englishTitle || d.productName || 'Handmade Craft',
          description: d.englishDescription || '',
          highlights: Array.isArray(d.descriptionFacts) ? d.descriptionFacts : [],
        },
        hi: {
          title: d.hindiTitle || d.productName || 'हस्तनिर्मित उत्पाद',
          description: d.hindiDescription || '',
          highlights: Array.isArray(d.descriptionFacts) ? d.descriptionFacts : [],
        },
        original: {
          title: d.productName || 'Original Transcript',
          description: text,
          highlights: [],
        },
        keywords: Array.isArray(d.keywords) ? d.keywords : [],
        suggestions: [],
      };
      setFacts(mappedFacts);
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
      setIsExtracting(false);
    }
  };

  const handleRegenerateStyle = () => {
    if (!facts) return;
    if (extractionMode === 'gemini') {
      setSaveMessage('Re-run Extract to refresh wording from Gemini without changing facts.');
      return;
    }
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
    setSaveMessage('');
  };

  const activeContent = output?.[activeTab] || null;

  const factRows = facts
    ? [
        ['Product', facts.productTypeEn || facts.productName || '—'],
        ['Category', facts.category || '—'],
        ['Subcategory', facts.subcategory || '—'],
        ['Material', facts.material?.length ? facts.material.join(', ') : '—'],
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
    <DashboardLayout title={t('cataloger.title')} subtitle={t('cataloger.subtitle')}>
      <div className="space-y-6 pb-10">
        <FadeUp>
          <Breadcrumb
            items={[
              { label: t('nav.dashboard'), to: '/dashboard' },
              { label: t('cataloger.title') },
            ]}
            backTo="/dashboard"
            backLabel={t('common.backToDashboard')}
          />
        </FadeUp>

        <FadeUp delay={0.03} className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1F3B34]">
              <Sparkles className="h-3.5 w-3.5 text-[#B8502C]" aria-hidden="true" />
              Meaning-Preserving Auto-Cataloger
            </p>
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
          <h2 className="font-display text-3xl font-medium tracking-[-0.025em] text-[#1E1A16] sm:text-[36px]">
            {t('cataloger.title')}
          </h2>
          <p className="max-w-3xl text-xs leading-relaxed text-[#52493F]">
            Speech → Raw transcript → Structured facts → English &amp; Hindi descriptions. Unknown fields stay empty and are never invented.
          </p>
        </FadeUp>

        <FadeUp delay={0.05}>
          <LanguageSelector
            selectedId={selectedLangId}
            onSelect={(id) => {
              stopListening();
              setSelectedLangId(id);
              setSpeechError('');
            }}
          />
        </FadeUp>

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
          <FadeUp delay={0.06} className="space-y-4 lg:col-span-5">
            <section className="space-y-4 rounded-[24px] border border-[#E8E0D4] bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B8502C]">
                    Step 1 · Speak or Type
                  </p>
                  <h3 className="mt-0.5 font-display text-xl font-medium text-[#1E1A16]">
                    What we heard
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
                    setOutput(null);
                    setSpeechError('');
                    setAiNotice('');
                    setSaveMessage('');
                  }}
                >
                  Clear
                </Button>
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
                  Raw Transcript (editable before extracting)
                </span>
                <textarea
                  rows={5}
                  value={rawTranscript}
                  onChange={(e) => {
                    setRawTranscript(e.target.value);
                    setSaveMessage('');
                  }}
                  placeholder={`Example: "This is a hand-painted terracotta vase made in West Bengal. It costs 850 rupees and takes two days to make."`}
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
                  ? 'Extracting facts…'
                  : aiStatus.geminiConfigured
                    ? 'Extract Facts with Gemini'
                    : 'Extract Facts & Build Listing'}
              </Button>
            </section>
          </FadeUp>

          <FadeUp delay={0.08} className="space-y-4 lg:col-span-7">
            {!facts || !output ? (
              <section className="rounded-[24px] border border-dashed border-[#D7CCB9] bg-white p-10 text-center">
                <Globe className="mx-auto h-10 w-10 text-[#B8A992]" aria-hidden="true" />
                <h3 className="mt-4 font-display text-xl font-medium text-[#1E1A16]">
                  Speak or enter your real product details
                </h3>
                <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#7A6F62]">
                  We preserve your exact raw transcript, extract only the facts you actually state (product, material, craft, origin, price, time), and build matching English &amp; Hindi listings without inventing claims.
                </p>
              </section>
            ) : (
              <>
                <section className="space-y-4 rounded-[24px] border border-[#E8E0D4] bg-white p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1F3B34]">
                        Step 2 · Extracted Details ({extractionMode === 'gemini' ? 'Gemini API' : 'Local Fact Extractor'})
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
                      Raw Transcript Preserved
                    </p>
                    <p className="mt-1 text-sm text-[#1E1A16]">“{facts.rawTranscript}”</p>
                  </div>

                  <dl className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-3">
                    {factRows.map(([label, val]) => (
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
                    ))}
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

                  {output.suggestions?.length > 0 && (
                    <div className="rounded-2xl border border-dashed border-[#DFCEB2] bg-[#FCF9F2] p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7D5B26]">
                        Optional Suggestions (Not added automatically)
                      </p>
                      <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[#52493F]">
                        {output.suggestions.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {saveMessage && (
                    <p role="status" className="rounded-xl bg-[#E2ECE8] px-3.5 py-2 text-xs font-semibold text-[#1F3B34]">
                      {saveMessage}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-2.5 pt-1">
                    <Button
                      type="button"
                      variant="primary"
                      size="md"
                      leftIcon={Check}
                      onClick={async () => {
                        setIsEditing(false);
                        if (isAuthenticated && user?.id) {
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
                            setSaveMessage('Approved facts & listing saved to KalaBackend.');
                          } catch (err) {
                            setSaveMessage(err?.message || 'Could not save to database.');
                          }
                        } else {
                          setSaveMessage('Approved facts & listing ready (sign in to persist to Supabase).');
                        }
                      }}
                    >
                      Accept &amp; Continue
                    </Button>
                  </div>
                </section>
              </>
            )}
          </FadeUp>
        </div>
      </div>
    </DashboardLayout>
  );
}
