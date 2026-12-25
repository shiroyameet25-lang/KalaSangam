import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ImagePlus,
  Loader2,
  RotateCcw,
  Scissors,
} from 'lucide-react';
import { ImageUploader } from './ImageUploader';
import { BeforeAfterViewer } from './BeforeAfterViewer';
import { StudioCanvas } from './StudioCanvas';
import { StudioPresetPicker } from './StudioPresetPicker';
import { ShadowControls } from './ShadowControls';
import { LightingControls } from './LightingControls';
import { TransformControls } from './TransformControls';
import { OutputFormatSelector } from './OutputFormatSelector';
import { PhotoQuality } from './PhotoQuality';
import { StudioActions } from './StudioActions';
import { Button } from '../ui/Button';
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
} from '../../utils/studioHandoff';
import { useLanguage } from '../../hooks/useLanguage';
import { useAuth } from '../../context/AuthContext';
import { saveImageStudioAssetRecord, uploadAiProcessedImage } from '../../services/supabaseData';
import { apiRequest } from '../../services/api';
import { cn } from '../../utils/cn';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(/\/+$/, '');

function formatFileSize(bytes) {
  if (!bytes) return 'Local file';
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

async function buildAlphaMaskFromCutoutUrl(objectUrl) {
  const img = await new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Invalid image response from background removal service.'));
    el.src = objectUrl;
  });

  const w = img.naturalWidth;
  const h = img.naturalHeight;
  if (!w || !h) {
    throw new Error('Invalid image response from background removal service.');
  }

  const readCanvas = document.createElement('canvas');
  readCanvas.width = w;
  readCanvas.height = h;
  const rctx = readCanvas.getContext('2d', { willReadFrequently: true });
  rctx.drawImage(img, 0, 0, w, h);
  const srcData = rctx.getImageData(0, 0, w, h).data;

  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = w;
  maskCanvas.height = h;
  const mctx = maskCanvas.getContext('2d');
  const maskImageData = mctx.createImageData(w, h);
  const mdata = maskImageData.data;

  const totalPixels = w * h;
  let fgPixels = 0;
  let transparentPixels = 0;
  for (let i = 0; i < totalPixels; i++) {
    const p = i * 4;
    const alpha = srcData[p + 3];
    if (alpha > 127) fgPixels++;
    if (alpha < 128) transparentPixels++;
    mdata[p] = 28;
    mdata[p + 1] = 22;
    mdata[p + 2] = 16;
    mdata[p + 3] = alpha;
  }
  mctx.putImageData(maskImageData, 0, 0);

  const coverageRatio = fgPixels / totalPixels;
  const transparentRatio = transparentPixels / totalPixels;
  if (transparentRatio < 0.01 || coverageRatio < 0.01) {
    throw new Error('Invalid image response: background was not removed cleanly.');
  }

  return {
    maskDataUrl: maskCanvas.toDataURL('image/png'),
    coverageRatio,
  };
}

/**
 * Shared real AI Image Studio workspace (BiRefNet + OpenCV via backend FastAPI).
 * Used both standalone at `/ai-image-studio` and embedded as Step 2 of `/add-product`.
 */
export function ImageStudioWorkspace({
  embedded = false,
  initialImage = null,
  initialIsolation = null,
  initialSettings = null,
  onStateChange = null,
  onComplete = null,
  onBack = null,
  onReplaceOriginal = null,
  completeLabel = 'Continue to AI Cataloger',
  allowOriginalContinue = false,
}) {
  const { t } = useLanguage();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [productImage, setProductImage] = useState(initialImage);
  const [isolation, setIsolation] = useState(initialIsolation);
  const [isIsolating, setIsIsolating] = useState(false);
  const [isolationError, setIsolationError] = useState('');

  const [viewMode, setViewMode] = useState(initialSettings?.viewMode || 'studio');
  const [presetId, setPresetId] = useState(initialSettings?.presetId || 'warm-neutral');
  const [formatId, setFormatId] = useState(initialSettings?.formatId || 'marketplace');
  const [exportMime, setExportMime] = useState(initialSettings?.exportMime || 'image/png');
  const [transform, setTransform] = useState(initialSettings?.transform || DEFAULT_TRANSFORM);
  const [shadow, setShadow] = useState(initialSettings?.shadow || DEFAULT_SHADOW);
  const [lighting, setLighting] = useState(initialSettings?.lighting || DEFAULT_LIGHTING);
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState('');
  const [toast, setToast] = useState('');
  const [statusCheckVersion, setStatusCheckVersion] = useState(0);
  const [studioBackend, setStudioBackend] = useState({
    checked: false,
    configured: false,
    online: false,
    status: 'checking',
    error: null,
    model: null,
    modelLoaded: false,
    missingConfig: null,
    missingDependencies: [],
  });

  const replaceInputRef = useRef(null);
  const objectUrlRef = useRef(null);
  const cutoutObjectUrlRef = useRef(null);
  const isolationRunRef = useRef(0);
  const autoProcessedRef = useRef(false);

  // Sync external initialImage when Step 1 photo changes in embedded mode
  useEffect(() => {
    if (!embedded || !initialImage?.url) return;
    if (productImage?.url !== initialImage.url) {
      setProductImage(initialImage);
      setIsolation(initialIsolation || null);
      setIsolationError('');
      autoProcessedRef.current = false;
    }
  }, [embedded, initialImage?.url]); // eslint-disable-line react-hooks/exhaustive-deps

  // Check real backend + FastAPI AI service status (and poll gently while BiRefNet warms up)
  useEffect(() => {
    let active = true;
    let pollTimer = null;

    const checkStatus = () => {
      fetch(`${API_BASE}/api/ai/status`)
        .then((r) => (r.ok ? r.json() : null))
        .then((body) => {
          if (!active) return;
          if (!body?.data) {
            setStudioBackend({
              checked: true,
              configured: false,
              online: false,
              status: 'offline',
              error: 'Backend AI status check failed.',
              model: null,
              modelLoaded: false,
              missingConfig: null,
              missingDependencies: [],
            });
            return;
          }
          const d = body.data;
          const nextStatus =
            d.imageStudioStatus ||
            (d.imageStudioOnline ? 'ready' : d.imageStudioMissingConfig ? 'unconfigured' : 'offline');
          setStudioBackend({
            checked: true,
            configured: Boolean(d.imageStudioServiceConfigured),
            online: Boolean(d.imageStudioOnline),
            status: nextStatus,
            error: d.imageStudioError || null,
            model: d.imageStudioModel || null,
            modelLoaded: Boolean(d.imageStudioModelLoaded),
            missingConfig: d.imageStudioMissingConfig || null,
            missingDependencies: d.imageStudioMissingDependencies || [],
          });
          if (nextStatus === 'loading' && active) {
            pollTimer = setTimeout(checkStatus, 4000);
          }
        })
        .catch(() => {
          if (active) {
            setStudioBackend({
              checked: true,
              configured: false,
              online: false,
              status: 'offline',
              error: 'Backend server is unreachable.',
              model: null,
              modelLoaded: false,
              missingConfig: null,
              missingDependencies: [],
            });
          }
        });
    };

    checkStatus();
    return () => {
      active = false;
      if (pollTimer) clearTimeout(pollTimer);
    };
  }, [statusCheckVersion]);

  // Propagate draft state up to AddProduct whenever studio edits change
  useEffect(() => {
    if (!embedded || !onStateChange) return;
    onStateChange({
      image: productImage,
      isolation,
      settings: { viewMode, presetId, formatId, exportMime, transform, shadow, lighting },
    });
  }, [embedded, productImage, isolation, viewMode, presetId, formatId, exportMime, transform, shadow, lighting]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      // In embedded mode, AddProduct may still hold cutoutObjectUrl inside productDraft across steps.
      if (!embedded && cutoutObjectUrlRef.current) {
        URL.revokeObjectURL(cutoutObjectUrlRef.current);
      }
    };
  }, [embedded]);

  const activePreset =
    STUDIO_PRESETS.find((p) => p.id === presetId) || STUDIO_PRESETS[0];
  const activeFormat =
    OUTPUT_FORMATS.find((f) => f.id === formatId) || OUTPUT_FORMATS[0];

  const runIsolation = async (imageInput) => {
    const targetImg =
      typeof imageInput === 'string'
        ? { url: imageInput, name: productImage?.name || 'product.jpg', file: productImage?.file || null }
        : imageInput || productImage;
    if (!targetImg?.url && !targetImg?.file) return;

    if (studioBackend.checked && (!studioBackend.configured || !studioBackend.online)) {
      setIsolation(null);
      setIsolationError(
        studioBackend.status === 'loading'
          ? 'BiRefNet model is still loading. Wait a moment and retry.'
          : studioBackend.missingConfig
            ? 'AI service is not configured. Set AI_SERVICE_URL on the backend.'
            : studioBackend.missingDependencies.length
              ? `BiRefNet dependencies are missing: ${studioBackend.missingDependencies.join(', ')}.`
              : studioBackend.error || 'AI service is not running or unreachable.'
      );
      return;
    }

    const runId = ++isolationRunRef.current;
    setIsIsolating(true);
    setIsolationError('');

    let ctrl;
    let timer;
    let nextCutoutUrl = null;
    try {
      ctrl = new AbortController();
      timer = setTimeout(() => ctrl.abort(), 215000);

      let uploadFile = targetImg.file instanceof File || targetImg.file instanceof Blob
        ? targetImg.file
        : null;
      if (!uploadFile) {
        let fetched;
        try {
          fetched = await fetch(targetImg.url);
        } catch {
          throw new Error('Image upload failed. Could not read the selected product photo.');
        }
        if (!fetched.ok) {
          throw new Error('Image upload failed. Could not read the selected product photo.');
        }
        const blob = await fetched.blob();
        uploadFile = new File([blob], targetImg.name || 'product.jpg', {
          type: blob.type || 'image/jpeg',
        });
      }

      const formData = new FormData();
      formData.append('image', uploadFile);

      // Do not set Content-Type manually so the browser includes the multipart boundary.
      const resp = await apiRequest('/api/ai/image-studio/remove-background', {
        method: 'POST',
        body: formData,
        signal: ctrl.signal,
        timeoutMs: 210000,
      });

      const contentType = String(resp.headers.get('content-type') || '').toLowerCase();
      if (!contentType.includes('image/png')) {
        throw new Error('Invalid image response. Expected a transparent PNG cutout.');
      }

      const pngBlob = await resp.blob();
      if (!pngBlob || pngBlob.size === 0) {
        throw new Error('Invalid image response. Returned PNG was empty.');
      }

      nextCutoutUrl = URL.createObjectURL(pngBlob);
      const { maskDataUrl, coverageRatio: measuredCoverage } = await buildAlphaMaskFromCutoutUrl(nextCutoutUrl);
      if (runId !== isolationRunRef.current) {
        URL.revokeObjectURL(nextCutoutUrl);
        return;
      }

      if (cutoutObjectUrlRef.current && cutoutObjectUrlRef.current !== nextCutoutUrl) {
        URL.revokeObjectURL(cutoutObjectUrlRef.current);
      }
      cutoutObjectUrlRef.current = nextCutoutUrl;

      const headerCoverage = Number(resp.headers.get('x-coverage-ratio'));
      const providerHeader = resp.headers.get('x-ai-provider') || 'birefnet-opencv';

      setIsolation({
        cutoutDataUrl: nextCutoutUrl,
        cutoutBlob: pngBlob,
        maskDataUrl,
        cutoutCanvas: null,
        maskCanvas: null,
        confidence: 'high',
        coverageRatio: Number.isFinite(headerCoverage) && headerCoverage > 0 ? headerCoverage : measuredCoverage,
        method: providerHeader === 'birefnet-opencv' ? 'birefnet-opencv' : 'ai-segmentation',
      });
      nextCutoutUrl = null;
      setViewMode('studio');
      setStudioBackend((prev) => ({
        ...prev,
        checked: true,
        configured: true,
        online: true,
        status: 'ready',
        error: null,
        modelLoaded: true,
      }));
    } catch (err) {
      if (nextCutoutUrl) URL.revokeObjectURL(nextCutoutUrl);
      if (runId !== isolationRunRef.current) return;
      setIsolation(null);
      setIsolationError(
        err?.name === 'AbortError'
          ? 'Background removal request timed out. Please try again.'
          : err?.message || 'Background removal request failed.'
      );
    } finally {
      if (timer) clearTimeout(timer);
      if (runId === isolationRunRef.current) setIsIsolating(false);
    }
  };

  // Receive optional handoff image when running standalone
  useEffect(() => {
    if (embedded) return;
    const handedOff = loadStudioSourceImage();
    if (!handedOff?.url) return;
    const handoffImg = {
      name: handedOff.name || 'product-photo.jpg',
      size: 'From Add Product',
      resolution: 'Ready',
      url: handedOff.url,
    };
    setProductImage(handoffImg);
    if (!autoProcessedRef.current) {
      autoProcessedRef.current = true;
      runIsolation(handoffImg);
    }
  }, [embedded]); // eslint-disable-line react-hooks/exhaustive-deps

  const flashToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? '' : prev)), 3000);
  };

  const resetAllForNewImage = (nextImg) => {
    setProductImage(nextImg);
    setIsolation(null);
    setIsolationError('');
    setExportError('');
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

    if (embedded && onReplaceOriginal) {
      onReplaceOriginal(nextImg);
    }
    if (studioBackend.online && studioBackend.configured) {
      runIsolation(nextImg);
    }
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
      file,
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

  const buildComposedBlob = (mimeType = 'image/png') =>
    renderStudioCompositionToBlob({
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
      mimeType,
    });

  const handleUsePhoto = async ({ useOriginalOnly = false } = {}) => {
    if (!productImage?.url) return;
    setIsExporting(true);
    setExportError('');
    try {
      let finalDataUrl = productImage.url;
      let finalBlob = productImage.file || null;
      const fileName = useOriginalOnly
        ? productImage.name || 'product-photo.jpg'
        : `studio-${(productImage.name || 'product').replace(/\.[^.]+$/, '')}.png`;

      if (!useOriginalOnly) {
        finalBlob = await buildComposedBlob('image/png');
        finalDataUrl = await blobToDataUrl(finalBlob);

        if (isAuthenticated && user?.id) {
          try {
            const { storagePath, signedUrl } = await uploadAiProcessedImage(
              user.id,
              productImage.name || 'studio-product',
              finalBlob,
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
              byteLength: finalBlob.size,
              lightingSettings: lighting,
              shadowSettings: shadow,
              transformSettings: transform,
              provider: isolation?.method || 'birefnet-opencv',
            });
          } catch (uploadErr) {
            console.error('[ImageStudioWorkspace] Supabase upload skipped:', uploadErr?.message);
          }
        }
      }

      if (embedded && onComplete) {
        onComplete({
          processedImage: {
            id: `studio-${Date.now()}`,
            name: fileName,
            url: finalDataUrl,
            blob: finalBlob,
            presetName: useOriginalOnly ? 'Original Photo' : activePreset.name,
            formatLabel: `${activeFormat.label} (${activeFormat.ratioLabel})`,
            isStudioProcessed: !useOriginalOnly && Boolean(isolation),
          },
          isolation,
          settings: { viewMode, presetId, formatId, exportMime, transform, shadow, lighting },
          usedOriginalOnly: useOriginalOnly,
        });
        return;
      }

      const savedOk = saveStudioFinalImage({
        id: `studio-${Date.now()}`,
        name: fileName,
        url: finalDataUrl,
        presetName: activePreset.name,
        formatLabel: `${activeFormat.label} (${activeFormat.ratioLabel})`,
        isStudioProcessed: Boolean(isolation),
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
      const blob = await buildComposedBlob(useMime);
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
    if (embedded && onBack) {
      onBack();
      return;
    }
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
  const aiLoading = studioBackend.checked && studioBackend.status === 'loading';
  const aiUnavailable =
    studioBackend.checked && (!studioBackend.online || !studioBackend.configured);
  const viewTabs = [
    { id: 'studio', label: t('aiStudio.studioResult') },
    { id: 'compare', label: t('aiStudio.beforeAfter') },
    { id: 'original', label: t('aiStudio.original') },
  ];

  return (
    <div className="space-y-5">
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

      {/* Real AI Service Status Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <p className="text-xs text-[#7A6F62]">
            {studioBackend.online
              ? `AI service ready — ${studioBackend.model || 'BiRefNet'} loaded`
              : studioBackend.checked
                ? studioBackend.status === 'loading'
                  ? 'Checking AI service... (BiRefNet model is loading)'
                  : studioBackend.missingConfig
                    ? `AI service unavailable — missing ${studioBackend.missingConfig}.`
                    : studioBackend.missingDependencies.length
                      ? `AI service unavailable — missing Python packages: ${studioBackend.missingDependencies.join(', ')}.`
                      : `AI service unavailable — ${studioBackend.error || 'Python FastAPI BiRefNet/OpenCV is unreachable.'}`
                : 'Checking AI service...'}
          </p>
          {studioBackend.checked && !studioBackend.online && studioBackend.status !== 'loading' && (
            <button
              type="button"
              onClick={() => setStatusCheckVersion((v) => v + 1)}
              className="text-xs font-semibold text-[#963E1F] underline underline-offset-2 cursor-pointer"
            >
              Retry service check
            </button>
          )}
        </div>
        {toast && (
          <span role="status" className="rounded-full bg-[#E2ECE8] px-4 py-1.5 text-xs font-semibold text-[#1F3B34]">
            {toast}
          </span>
        )}
      </div>

      {/* Ready banner when background removal succeeds in embedded Step 2 */}
      {embedded && isolation && !isIsolating && !isolationError && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C5D8D0] bg-[#E2ECE8]/85 px-4 py-3.5 text-sm text-[#1F3B34]"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">Your product image is ready</p>
              <p className="text-xs opacity-90">
                Real BiRefNet background cutout applied. Adjust studio backdrop, shadow, lighting, or framing below, then continue.
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="primary"
            size="sm"
            rightIcon={ArrowRight}
            loading={isExporting}
            onClick={() => handleUsePhoto({ useOriginalOnly: false })}
          >
            {completeLabel}
          </Button>
        </div>
      )}

      {!hasImage ? (
        <ImageUploader
          onSelectFile={handleSelectFile}
          onSelectSampleUrl={handleSelectSample}
        />
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-12">
          {/* LEFT: Photo actions, Background Removal & Studio Styles */}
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
                    {productImage.resolution || productImage.size}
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

              {/* Background Removal */}
              <div className="space-y-2 border-t border-[#EFE8DC] pt-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1F3B34]">
                    <Scissors className="h-3.5 w-3.5" aria-hidden="true" />
                    Background Removal
                  </p>
                  {isIsolating ? (
                    <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#B8502C]">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      Removing background…
                    </span>
                  ) : isolation ? (
                    <span className="rounded-full bg-[#E2ECE8] px-2 py-0.5 text-[10px] font-semibold text-[#1F3B34]">
                      Alpha cutout
                    </span>
                  ) : null}
                </div>

                {aiUnavailable && (
                  <p className="rounded-xl border border-[#EFE3CC] bg-[#FCF8F0] px-3 py-2 text-[11px] leading-relaxed text-[#7D5B26]">
                    {aiLoading
                      ? 'BiRefNet model is loading. Remove Background will enable automatically once ready.'
                      : studioBackend.missingConfig
                        ? 'AI service unavailable. Set AI_SERVICE_URL on the backend.'
                        : studioBackend.missingDependencies.length
                          ? `AI service unavailable. Missing Python packages: ${studioBackend.missingDependencies.join(', ')}.`
                          : studioBackend.error || 'AI service is not running. Start the Python FastAPI BiRefNet service and verify GET /health.'}
                  </p>
                )}

                <Button
                  type="button"
                  variant={isolation ? 'outline' : 'primary'}
                  size="sm"
                  disabled={isIsolating || aiUnavailable}
                  onClick={() => runIsolation(productImage)}
                  className="w-full"
                >
                  {isIsolating ? 'Removing background…' : isolation ? 'Re-run Background Removal' : 'Remove Background'}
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

          {/* CENTER: Sticky Live Composition Canvas & Before/After */}
          <div className="min-w-0 space-y-4 lg:col-span-6 lg:sticky lg:top-6 lg:self-start">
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
              {isIsolating && (
                <div
                  role="status"
                  className="mb-3 flex items-center gap-2 rounded-xl border border-[#E5D3B0] bg-[#FCF9F1] px-3.5 py-2.5 text-xs font-semibold text-[#7D5B26]"
                >
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
                  <span>Removing background… (BiRefNet CPU inference may take ~30–90s)</span>
                </div>
              )}

              {isolationError && (
                <div role="alert" className="mb-3 flex items-start gap-2 rounded-xl border border-[#EBCAB9] bg-[#FCF4F0] px-3.5 py-2.5 text-xs text-[#963E1F]">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="flex-1">{isolationError}</span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isIsolating}
                    onClick={() => runIsolation(productImage)}
                  >
                    Retry
                  </Button>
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
                  {productImage.resolution || ''} {productImage.size ? `· ${productImage.size}` : ''}
                </span>
              </div>
            </div>

            {/* Embedded Navigation Footer */}
            {embedded && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] border border-[#E8E0D4] bg-white px-5 py-4">
                <Button type="button" variant="ghost" size="md" leftIcon={ArrowLeft} onClick={onBack}>
                  Back to Photo
                </Button>
                <div className="flex flex-wrap items-center gap-2.5">
                  {allowOriginalContinue && !isolation && (
                    <Button
                      type="button"
                      variant="outline"
                      size="md"
                      loading={isExporting}
                      disabled={isIsolating}
                      onClick={() => handleUsePhoto({ useOriginalOnly: true })}
                    >
                      Continue with Original Image
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="primary"
                    size="md"
                    rightIcon={ArrowRight}
                    loading={isExporting}
                    disabled={isIsolating || !isolation}
                    onClick={() => handleUsePhoto({ useOriginalOnly: false })}
                  >
                    {completeLabel}
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: Independently Scrollable Controls Panel */}
          <div className="min-w-0 space-y-5 lg:col-span-3 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto lg:pr-1">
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
                onUsePhoto={() => handleUsePhoto({ useOriginalOnly: embedded && !isolation })}
                onDownload={handleDownload}
                onStartOver={handleStartOver}
              />
            </div>
          </div>
        </div>
      )}

      {/* Mobile sticky bar (standalone only) */}
      {!embedded && hasImage && (
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-2.5 border-t border-[#E8E0D4] bg-[#FAF7F2]/95 px-4 py-3 shadow-[0_-10px_30px_-14px_rgba(30,26,22,0.16)] backdrop-blur-md lg:hidden">
          <Button
            type="button"
            variant="primary"
            size="md"
            leftIcon={Check}
            loading={isExporting}
            disabled={isIsolating}
            onClick={() => handleUsePhoto({ useOriginalOnly: false })}
            className="flex-1"
          >
            {t('aiStudio.useThisPhoto')}
          </Button>
          <Button type="button" variant="outline" size="md" onClick={handleStartOver}>
            {t('common.reset')}
          </Button>
        </div>
      )}
    </div>
  );
}
