import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ChevronRight,
  ImagePlus,
  Loader2,
  RotateCcw,
  Scissors,
  Sparkles,
} from 'lucide-react';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { ImageUploader } from '../components/image-studio/ImageUploader';
import { BeforeAfterViewer } from '../components/image-studio/BeforeAfterViewer';
import { StudioCanvas } from '../components/image-studio/StudioCanvas';
import { StudioPresetPicker } from '../components/image-studio/StudioPresetPicker';
import { ShadowControls } from '../components/image-studio/ShadowControls';
import { LightingControls } from '../components/image-studio/LightingControls';
import { TransformControls } from '../components/image-studio/TransformControls';
import { OutputFormatSelector } from '../components/image-studio/OutputFormatSelector';
import { PhotoQuality } from '../components/image-studio/PhotoQuality';
import { StudioActions } from '../components/image-studio/StudioActions';
import { Button } from '../components/ui/Button';
import {
  DEFAULT_LIGHTING,
  DEFAULT_SHADOW,
  DEFAULT_TRANSFORM,
  OUTPUT_FORMATS,
  STUDIO_PRESETS,
  blobToDataUrl,
  loadStudioSourceImage,
  renderStudioCompositionToBlob,
  saveStudioFinalImage,
} from '../utils/studioHandoff';
import { isolateProductLocally } from '../utils/subjectSegmentation';
import { FadeUp } from '../components/common/MotionPrimitives';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLanguage } from '../hooks/useLanguage';
import { useAuth } from '../context/AuthContext';
import { saveImageStudioAssetRecord, uploadAiProcessedImage } from '../services/supabaseData';
import { cn } from '../utils/cn';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(/\/+$/, '');

function formatFileSize(bytes) {
  if (!bytes) return 'Local file';
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function AIImageStudio() {
  useDocumentTitle('AI Image Studio');
  const { t } = useLanguage();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [productImage, setProductImage] = useState(null);
  const [isolation, setIsolation] = useState(null); // { cutoutDataUrl, maskDataUrl, cutoutCanvas, maskCanvas, confidence, coverageRatio, method }
  const [tolerance, setTolerance] = useState(28);
  const [isIsolating, setIsIsolating] = useState(false);
  const [isolationError, setIsolationError] = useState('');

  const [viewMode, setViewMode] = useState('studio'); // 'studio' | 'compare' | 'original'
  const [presetId, setPresetId] = useState('warm-neutral');
  const [formatId, setFormatId] = useState('marketplace');
  const [exportMime, setExportMime] = useState('image/png');
  const [transform, setTransform] = useState(DEFAULT_TRANSFORM);
  const [shadow, setShadow] = useState(DEFAULT_SHADOW);
  const [lighting, setLighting] = useState(DEFAULT_LIGHTING);
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState('');
  const [toast, setToast] = useState('');
  const [studioBackend, setStudioBackend] = useState({ checked: false, online: false, model: null });

  const replaceInputRef = useRef(null);
  const objectUrlRef = useRef(null);
  const isolationRunRef = useRef(0);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/ai/status`)
      .then((r) => (r.ok ? r.json() : null))
      .then((body) => {
        if (!active || !body?.data) return;
        setStudioBackend({
          checked: true,
          online: Boolean(body.data.imageStudioOnline),
          model: body.data.imageStudioModel || null,
        });
      })
      .catch(() => {
        if (active) setStudioBackend({ checked: true, online: false, model: null });
      });
    return () => {
      active = false;
    };
  }, []);

  const activePreset =
    STUDIO_PRESETS.find((p) => p.id === presetId) || STUDIO_PRESETS[0];
  const activeFormat =
    OUTPUT_FORMATS.find((f) => f.id === formatId) || OUTPUT_FORMATS[0];

  const runIsolation = async (src, tol) => {
    if (!src) return;
    const runId = ++isolationRunRef.current;
    setIsIsolating(true);
    setIsolationError('');

    // If the Python FastAPI BiRefNet/OpenCV service is online, process through it first
    if (studioBackend.online) {
      let ctrl = new AbortController();
      let timer = setTimeout(() => ctrl.abort(), 45000);
      try {
        const blob = await fetch(src).then((r) => r.blob());
        const b64 = await blobToDataUrl(blob);
        const resp = await fetch(`${API_BASE}/api/ai/image-studio/process`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            image_base64: b64,
            preset_id: presetId,
            brightness: lighting.brightness ?? 100,
            contrast: lighting.contrast ?? 100,
            shadow_strength: shadow.opacity ?? 0.28,
          }),
          signal: ctrl.signal,
        });
        clearTimeout(timer);
        if (resp.ok) {
          const body = await resp.json();
          if (runId !== isolationRunRef.current) return;
          const d = body?.data;
          if (d?.cutout_data_url && d?.mask_data_url) {
            setIsolation({
              cutoutDataUrl: d.cutout_data_url,
              maskDataUrl: d.mask_data_url,
              cutoutCanvas: null,
              maskCanvas: null,
              confidence: 'high',
              coverageRatio: Number(d.coverage_ratio) || 0.5,
              method: 'birefnet-opencv',
            });
            setIsIsolating(false);
            return;
          }
        }
      } catch {
        clearTimeout(timer);
        // Fall through honestly to local canvas isolation with clear disclosure
      }
    }

    let timeoutHandle;
    try {
      const result = await Promise.race([
        isolateProductLocally(src, { tolerance: tol }),
        new Promise((_, reject) => {
          timeoutHandle = setTimeout(() => reject(new Error('timeout')), 15000);
        }),
      ]);
      if (runId !== isolationRunRef.current) return;
      setIsolation(result);
    } catch (err) {
      if (runId !== isolationRunRef.current) return;
      setIsolation(null);
      setIsolationError(
        err?.message === 'timeout'
          ? 'Processing is taking longer than expected. Please try again.'
          : 'Could not isolate the subject from this image. You can still adjust framing, lighting, and export.'
      );
    } finally {
      clearTimeout(timeoutHandle);
      if (runId === isolationRunRef.current) setIsIsolating(false);
    }
  };

  // Receive optional handoff image from Add Product
  useEffect(() => {
    const handedOff = loadStudioSourceImage();
    if (!handedOff?.url) return;
    setProductImage({
      name: handedOff.name || 'product-photo.jpg',
      size: 'From Add Product',
      resolution: 'Ready',
      url: handedOff.url,
    });
    runIsolation(handedOff.url, tolerance);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  const flashToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? '' : prev)), 3000);
  };

  const resetAllForNewImage = (nextImg) => {
    setProductImage(nextImg);
    setIsolation(null);
    setIsolationError('');
    setExportError('');
    setTolerance(28);
    setTransform(DEFAULT_TRANSFORM);
    setLighting(DEFAULT_LIGHTING);
    setShadow(DEFAULT_SHADOW);
    setViewMode('studio');

    const probe = new Image();
    probe.onload = () => {
      setProductImage((prev) =>
        prev && prev.url === nextImg.url
          ? { ...prev, resolution: `${probe.naturalWidth} × ${probe.naturalHeight} px` }
          : prev
      );
    };
    probe.src = nextImg.url;
    runIsolation(nextImg.url, 28);
  };

  const handleSelectFile = (file) => {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;
    resetAllForNewImage({
      name: file.name,
      size: formatFileSize(file.size),
      resolution: 'Reading…',
      url,
    });
  };

  const handleSelectSample = (sample) => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    resetAllForNewImage({
      name: `${sample.id}.jpg`,
      size: 'Sample craft photo',
      resolution: 'Ready',
      url: sample.url,
    });
  };

  const handleCenter = () => {
    setTransform((prev) => ({ ...prev, x: 0, y: 0 }));
    if (viewMode === 'original') setViewMode('studio');
    flashToast('Photo centered in frame');
  };

  const handleResetPosition = () => {
    setTransform(DEFAULT_TRANSFORM);
    if (viewMode === 'original') setViewMode('studio');
  };

  const handleResetAdjustments = () => {
    setTransform(DEFAULT_TRANSFORM);
    setLighting(DEFAULT_LIGHTING);
    setShadow(DEFAULT_SHADOW);
    flashToast('Studio adjustments reset');
  };

  const handleFormatChange = (nextFormatId) => {
    setFormatId(nextFormatId);
    setTransform((prev) => ({
      ...prev,
      x: 0,
      y: 0,
      scale: nextFormatId === 'b2b-catalog' ? 0.94 : 1,
    }));
  };

  const handleUsePhoto = async () => {
    if (!productImage?.url) return;
    setIsExporting(true);
    setExportError('');
    try {
      const blob = await renderStudioCompositionToBlob({
        imageSrc: productImage.url,
        cutoutCanvas: isolation?.cutoutCanvas || null,
        cutoutSrc: isolation?.cutoutDataUrl || null,
        maskCanvas: isolation?.maskCanvas || null,
        maskSrc: isolation?.maskDataUrl || null,
        preset: activePreset,
        format: activeFormat,
        transform,
        shadow,
        lighting,
        mimeType: 'image/png',
      });
      const dataUrl = await blobToDataUrl(blob);
      const fileName = `studio-${(productImage.name || 'product').replace(/\.[^.]+$/, '')}.png`;
      if (isAuthenticated && user?.id) {
        try {
          const { storagePath, signedUrl } = await uploadAiProcessedImage(
            user.id,
            productImage.name || 'studio-product',
            blob,
            fileName
          );
          await saveImageStudioAssetRecord(user.id, {
            originalFilename: productImage.name || 'product',
            processedStoragePath: storagePath,
            processedUrl: signedUrl,
            bucketName: 'ai-processed-images',
            presetId: activePreset.id,
            outputFormat: activeFormat.id,
            mimeType: 'image/png',
            byteLength: blob.size,
            lightingSettings: lighting,
            shadowSettings: shadow,
            transformSettings: transform,
            provider: isolation?.method || 'local-canvas',
          });
        } catch (uploadErr) {
          console.error('[AIImageStudio] Supabase upload skipped:', uploadErr?.message);
        }
      }
      const savedOk = saveStudioFinalImage({
        id: `studio-${Date.now()}`,
        name: fileName,
        url: dataUrl,
        presetName: activePreset.name,
        formatLabel: `${activeFormat.label} (${activeFormat.ratioLabel})`,
        isStudioProcessed: true,
      });
      if (!savedOk) {
        flashToast('Browser storage full — use Download to save the image.');
        return;
      }
      navigate('/add-product');
    } catch {
      setExportError('Could not prepare the studio image. Try downloading or resetting position.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownload = async () => {
    if (!productImage?.url) return;
    setIsExporting(true);
    setExportError('');
    try {
      const useMime = activePreset.transparent ? 'image/png' : exportMime;
      const ext = useMime === 'image/jpeg' ? 'jpg' : 'png';
      const blob = await renderStudioCompositionToBlob({
        imageSrc: productImage.url,
        cutoutCanvas: isolation?.cutoutCanvas || null,
        cutoutSrc: isolation?.cutoutDataUrl || null,
        maskCanvas: isolation?.maskCanvas || null,
        maskSrc: isolation?.maskDataUrl || null,
        preset: activePreset,
        format: activeFormat,
        transform,
        shadow,
        lighting,
        mimeType: useMime,
      });
      const dlUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = dlUrl;
      link.download = `kalasangam-${presetId}-${formatId}.${ext}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(dlUrl), 1500);
      flashToast(`Studio ${ext.toUpperCase()} downloaded (${Math.round(blob.size / 1024)} KB)`);
    } catch {
      setExportError('Could not generate the studio export.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleStartOver = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setProductImage(null);
    setIsolation(null);
    setIsolationError('');
    setExportError('');
    setTransform(DEFAULT_TRANSFORM);
    setLighting(DEFAULT_LIGHTING);
    setShadow(DEFAULT_SHADOW);
    setViewMode('studio');
  };

  const hasImage = Boolean(productImage?.url);
  const isCentered = Math.abs(transform.x) <= 4 && Math.abs(transform.y) <= 4;
  const isBalanced = lighting.brightness >= 80 && lighting.brightness <= 120;
  const viewTabs = [
    { id: 'studio', label: t('aiStudio.studioResult') },
    { id: 'compare', label: t('aiStudio.beforeAfter') },
    { id: 'original', label: t('aiStudio.original') },
  ];

  return (
    <DashboardLayout
      title={t('aiStudio.title')}
      subtitle={t('aiStudio.subtitle')}
    >
      <div className="space-y-6 pb-24 lg:pb-6">
        <input
          ref={replaceInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleSelectFile(file);
            e.target.value = '';
          }}
        />

        {/* Breadcrumb + Back */}
        <FadeUp className="flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-medium text-[#7A6F62] sm:text-[13px]">
            <Link to="/dashboard" className="transition hover:text-[#1E1A16]">
              {t('nav.dashboard')}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-[#A79B8A]" aria-hidden="true" />
            <span className="font-semibold text-[#1E1A16]">{t('aiStudio.title')}</span>
          </nav>
          <Button to="/add-product" variant="ghost" size="sm" leftIcon={ArrowLeft}>
            {t('common.backToAddProduct')}
          </Button>
        </FadeUp>

        {/* Heading + Honest Processing Disclosure */}
        <FadeUp delay={0.04} className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B8502C]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {t('aiStudio.eyebrow')}
            </p>
            <h2 className="mt-1 font-display text-3xl font-medium tracking-[-0.025em] text-[#1E1A16] sm:text-[36px]">
              {t('aiStudio.title')}
            </h2>
            <p className="mt-1 text-xs text-[#7A6F62]">
              {studioBackend.online
                ? `Connected to Python FastAPI BiRefNet + OpenCV (${studioBackend.model || 'BiRefNet'}).`
                : 'Python BiRefNet/OpenCV service offline — running local canvas silhouette mask & shadow compositing (not BiRefNet).'}
            </p>
          </div>
          {toast && (
            <span role="status" className="rounded-full bg-[#E2ECE8] px-4 py-1.5 text-xs font-semibold text-[#1F3B34]">
              {toast}
            </span>
          )}
        </FadeUp>

        {!hasImage ? (
          <FadeUp delay={0.06}>
            <ImageUploader
              onSelectFile={handleSelectFile}
              onSelectSampleUrl={handleSelectSample}
            />
          </FadeUp>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-12">
            {/* LEFT: Photo actions, Subject Isolation & Studio Styles */}
            <div className="min-w-0 space-y-5 lg:col-span-3">
              <div className="space-y-3 rounded-[22px] border border-[#E8E0D4] bg-white p-4 sm:p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
                  Product Photo
                </p>
                <div className="flex items-center gap-3 rounded-2xl border border-[#EFE7DB] bg-[#FAF7F2] p-2">
                  <img
                    src={productImage.url}
                    alt={productImage.name}
                    className="h-12 w-12 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#1E1A16]">
                      {productImage.name}
                    </p>
                    <p className="truncate text-[10.5px] text-[#7A6F62]">
                      {productImage.resolution}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    leftIcon={ImagePlus}
                    onClick={() => replaceInputRef.current?.click()}
                  >
                    {t('aiStudio.replace')}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    leftIcon={RotateCcw}
                    onClick={handleResetAdjustments}
                  >
                    {t('common.reset')}
                  </Button>
                </div>

                {/* Subject Isolation Controls */}
                <div className="space-y-2 border-t border-[#EFE8DC] pt-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1F3B34]">
                      <Scissors className="h-3.5 w-3.5" aria-hidden="true" />
                      Subject Mask
                    </p>
                    {isIsolating ? (
                      <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#B8502C]">
                        <Loader2 className="h-3 w-3 animate-spin" />
                        Isolating…
                      </span>
                    ) : isolation ? (
                      <span className={cn(
                        'rounded-full px-2 py-0.5 text-[10px] font-semibold',
                        isolation.confidence === 'low'
                          ? 'bg-[#FCF4F0] text-[#963E1F]'
                          : 'bg-[#E2ECE8] text-[#1F3B34]'
                      )}>
                        {isolation.confidence === 'high'
                          ? 'Alpha cutout'
                          : isolation.confidence === 'good'
                            ? 'Mask ready'
                            : 'Adjust sensitivity'}
                      </span>
                    ) : null}
                  </div>
                  <label className="block">
                    <div className="mb-1 flex justify-between text-[#52493F]">
                      <span>Edge Sensitivity</span>
                      <span className="font-mono font-semibold text-[#1E1A16]">{tolerance}</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="68"
                      value={tolerance}
                      disabled={isIsolating}
                      onChange={(e) => setTolerance(Number(e.target.value))}
                      onMouseUp={() => runIsolation(productImage.url, tolerance)}
                      onTouchEnd={() => runIsolation(productImage.url, tolerance)}
                      className="craft-slider w-full"
                    />
                  </label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isIsolating}
                    onClick={() => runIsolation(productImage.url, tolerance)}
                    className="w-full"
                  >
                    {isIsolating ? 'Processing mask…' : 'Re-run Subject Isolation'}
                  </Button>
                </div>
              </div>

              <div className="rounded-[22px] border border-[#E8E0D4] bg-white p-4 sm:p-5">
                <StudioPresetPicker
                  value={presetId}
                  onChange={(id) => {
                    setPresetId(id);
                    if (viewMode === 'original') setViewMode('studio');
                  }}
                />
              </div>
            </div>

            {/* CENTER: Live Composition Canvas & Before/After */}
            <div className="min-w-0 space-y-4 lg:col-span-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div
                  role="tablist"
                  aria-label="Preview view mode"
                  className="flex flex-wrap items-center gap-1 rounded-full border border-[#E8E0D4] bg-white p-1"
                >
                  {viewTabs.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={viewMode === tab.id}
                      onClick={() => setViewMode(tab.id)}
                      className={cn(
                        'min-h-[34px] rounded-full px-3.5 text-xs font-semibold transition cursor-pointer',
                        viewMode === tab.id
                          ? 'bg-[#1E1A16] text-[#FAF7F2]'
                          : 'text-[#52493F] hover:text-[#1E1A16]'
                      )}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                {isolation && (
                  <span className="text-[11px] text-[#7A6F62]">
                    Subject area: {Math.round(isolation.coverageRatio * 100)}%
                  </span>
                )}
              </div>

              <div className="rounded-[26px] border border-[#E8E0D4] bg-white p-4 sm:p-6">
                {isolationError && (
                  <div role="alert" className="mb-3 flex items-start gap-2 rounded-xl border border-[#EBCAB9] bg-[#FCF4F0] px-3.5 py-2.5 text-xs text-[#963E1F]">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{isolationError}</span>
                  </div>
                )}

                <AnimatePresence mode="wait">
                  {viewMode === 'compare' ? (
                    <BeforeAfterViewer
                      key="studio-compare"
                      imageSrc={productImage.url}
                      cutoutSrc={isolation?.cutoutDataUrl || null}
                      maskSrc={isolation?.maskDataUrl || null}
                      preset={activePreset}
                      format={activeFormat}
                      transform={transform}
                      shadow={shadow}
                      lighting={lighting}
                    />
                  ) : (
                    <StudioCanvas
                      key={`canvas-${viewMode}`}
                      viewMode={viewMode}
                      imageSrc={productImage.url}
                      cutoutSrc={isolation?.cutoutDataUrl || null}
                      maskSrc={isolation?.maskDataUrl || null}
                      preset={activePreset}
                      format={activeFormat}
                      transform={transform}
                      shadow={shadow}
                      lighting={lighting}
                      onTransformChange={setTransform}
                    />
                  )}
                </AnimatePresence>

                {exportError && (
                  <p role="alert" className="mt-3 rounded-xl border border-[#EBCAB9] bg-[#FCF4F0] px-3.5 py-2 text-xs font-medium text-[#963E1F]">
                    {exportError}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F2ECE1] pt-3 text-[11px] text-[#7A6F62]">
                  <span className="truncate font-medium text-[#52493F]">
                    {productImage.name}
                  </span>
                  <span>
                    {productImage.resolution} · {productImage.size}
                  </span>
                </div>
              </div>
            </div>

            {/* RIGHT: Format, Position/Scale/Rotation, Silhouette Shadow, Lighting & Export */}
            <div className="min-w-0 space-y-5 lg:col-span-3">
              <div className="space-y-5 rounded-[22px] border border-[#E8E0D4] bg-white p-4 sm:p-5">
                <OutputFormatSelector value={formatId} onChange={handleFormatChange} />

                <TransformControls
                  value={transform}
                  onChange={(next) => {
                    setTransform(next);
                    if (viewMode === 'original') setViewMode('studio');
                  }}
                  onCenter={handleCenter}
                  onReset={handleResetPosition}
                />

                <ShadowControls
                  value={shadow}
                  disabled={!isolation?.maskDataUrl}
                  onChange={(next) => {
                    setShadow(next);
                    if (viewMode === 'original') setViewMode('studio');
                  }}
                />

                <LightingControls
                  value={lighting}
                  onChange={(next) => {
                    setLighting(next);
                    if (viewMode === 'original') setViewMode('studio');
                  }}
                  onReset={() => setLighting(DEFAULT_LIGHTING)}
                />
              </div>

              <PhotoQuality
                hasImage={hasImage}
                isCentered={isCentered}
                isBalanced={isBalanced}
              />

              <div className="hidden space-y-3 rounded-[22px] border border-[#E8E0D4] bg-white p-4 sm:p-5 lg:block">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#52493F]">Export Format</span>
                  <div className="inline-flex rounded-full border border-[#E2D8C7] bg-[#FAF7F2] p-0.5">
                    {['image/png', 'image/jpeg'].map((mime) => (
                      <button
                        key={mime}
                        type="button"
                        disabled={activePreset.transparent && mime === 'image/jpeg'}
                        onClick={() => setExportMime(mime)}
                        className={cn(
                          'rounded-full px-2.5 py-1 text-[10.5px] font-semibold transition cursor-pointer disabled:opacity-40',
                          exportMime === mime || (activePreset.transparent && mime === 'image/png')
                            ? 'bg-[#1E1A16] text-white'
                            : 'text-[#52493F]'
                        )}
                      >
                        {mime === 'image/png' ? 'PNG' : 'JPEG'}
                      </button>
                    ))}
                  </div>
                </div>
                <StudioActions
                  hasImage={hasImage}
                  isExporting={isExporting || isIsolating}
                  onUsePhoto={handleUsePhoto}
                  onDownload={handleDownload}
                  onStartOver={handleStartOver}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {hasImage && (
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-2.5 border-t border-[#E8E0D4] bg-[#FAF7F2]/95 px-4 py-3 shadow-[0_-10px_30px_-14px_rgba(30,26,22,0.16)] backdrop-blur-md lg:hidden">
          <Button
            type="button"
            variant="primary"
            size="md"
            leftIcon={Check}
            loading={isExporting}
            disabled={isIsolating}
            onClick={handleUsePhoto}
            className="flex-1"
          >
            {t('aiStudio.useThisPhoto')}
          </Button>
          <Button type="button" variant="outline" size="md" onClick={handleStartOver}>
            {t('common.reset')}
          </Button>
        </div>
      )}
    </DashboardLayout>
  );
}
