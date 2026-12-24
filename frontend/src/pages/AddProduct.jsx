import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  CheckCircle2,
  ChevronRight,
  Edit3,
  Image as ImageIcon,
  ImagePlus,
  LayoutDashboard,
  PlusCircle,
  Sparkles,
  Store,
  Trash2,
  Upload,
} from 'lucide-react';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { StepIndicator } from '../components/product/StepIndicator';
import { ImageStudioWorkspace } from '../components/image-studio/ImageStudioWorkspace';
import { AutoCatalogerWorkspace } from '../components/cataloger/AutoCatalogerWorkspace';
import { ProductForm } from '../components/product/ProductForm';
import { CostBreakdown } from '../components/pricing/CostBreakdown';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { FadeUp, EDITORIAL_EASE } from '../components/common/MotionPrimitives';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatINR } from '../utils/formatters';
import {
  extractMaterialsFromText,
  formatMaterialValue,
} from '../utils/factExtractor';
import {
  computeCatalogBenchmark,
  computeTransparentRecommendation,
} from '../utils/pricingCalculator';
import { useLanguage } from '../hooks/useLanguage';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { uploadProductImage } from '../services/supabaseData';
import { cn } from '../utils/cn';

const DRAFT_STORAGE_KEY = 'kalasangam_add_product_draft_v2';
const MAX_IMAGE_MB = 12;
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const PROGRESSIVE_STEPS = [
  { id: 1, code: '01', label: 'Photo', short: 'Photo' },
  { id: 2, code: '02', label: 'Image Studio', short: 'Studio' },
  { id: 3, code: '03', label: 'AI Catalog', short: 'Catalog' },
  { id: 4, code: '04', label: 'Details & Price', short: 'Details' },
  { id: 5, code: '05', label: 'Review & Publish', short: 'Review' },
];

const INITIAL_DRAFT = {
  // Media (kept in React state; blobs/large data URLs are not written to sessionStorage)
  originalImage: null,
  processedImage: null,
  imageMask: null,
  isolation: null,
  studioSettings: null,
  usedOriginalOnly: false,
  // Voice & Catalog
  sourceLanguage: 'gu',
  transcript: '',
  catalogFacts: null,
  catalogOutput: null,
  extractionMode: '',
  englishDescription: '',
  hindiDescription: '',
  // Structured product fields
  productName: '',
  category: '',
  categoryDbId: '',
  subcategory: '',
  subcategoryDbId: '',
  craftTechnique: 'Handwoven',
  color: '',
  material: '',
  dimensions: '',
  length: '',
  width: '',
  height: '',
  weight: '',
  weightUnit: 'g',
  origin: '',
  artisanRegion: 'West India',
  productionTime: '5–7 days',
  price: '',
  currency: 'INR',
  unitLabel: 'piece',
  MOQ: '1',
  stock: '10',
  customization: false,
  customizationNotes: '',
  careInstructions: '',
  // Pricing assistant
  costs: { material: '', labour: '', packaging: '', other: '' },
  pricingQuality: 'standard',
  pricingComplexity: 'moderate',
  suggestedPriceInfo: null,
};

function parseDimensions(dimStr) {
  if (!dimStr) return { length: '', width: '', height: '' };
  const nums = String(dimStr).match(/[\d.]+/g) || [];
  return { length: nums[0] || '', width: nums[1] || '', height: nums[2] || '' };
}

function parseWeight(weightStr) {
  if (!weightStr) return { weight: '', weightUnit: 'g' };
  const numMatch = String(weightStr).match(/[\d.]+/);
  const unit = /kg/i.test(String(weightStr)) ? 'kg' : 'g';
  return { weight: numMatch ? numMatch[0] : '', weightUnit: unit };
}

function readPersistedDraftMeta() {
  try {
    const raw = window.sessionStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed ? parsed : null;
  } catch {
    return null;
  }
}

export function AddProduct() {
  const [searchParams] = useSearchParams();
  const editKey = searchParams.get('edit') || '';
  useDocumentTitle(editKey ? 'Edit Product' : 'Add New Product');

  const { t } = useLanguage();
  const { user, isAuthenticated } = useAuth();
  const { categories, products: catalogProducts, createProduct, updateProduct, getProductByKey } = useCatalog();

  const [editingProduct, setEditingProduct] = useState(null);
  const [currentStep, setCurrentStep] = useState(editKey ? 4 : 1);
  const [maxUnlockedStep, setMaxUnlockedStep] = useState(editKey ? 5 : 1);
  const [completedSteps, setCompletedSteps] = useState([]);

  const [productDraft, setProductDraft] = useState(() => {
    if (editKey) return INITIAL_DRAFT;
    const saved = readPersistedDraftMeta();
    return saved ? { ...INITIAL_DRAFT, ...saved } : INITIAL_DRAFT;
  });

  const [uploadError, setUploadError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [materialEditedManually, setMaterialEditedManually] = useState(false);
  const [pricingError, setPricingError] = useState('');
  const [isCalculatingPrice, setIsCalculatingPrice] = useState(false);
  const [isGeneratingDesc, setIsGeneratingDesc] = useState(false);

  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState('');
  const [draftSavedNotice, setDraftSavedNotice] = useState('');
  const [publishedProduct, setPublishedProduct] = useState(null);

  const fileInputRef = useRef(null);
  const objectUrlRef = useRef(null);

  // Clean up object URL on unmount
  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  // Safely persist text/metadata portion of draft to sessionStorage (never blobs or huge base64)
  useEffect(() => {
    if (editKey || publishedProduct) return;
    try {
      const {
        originalImage: _oi,
        processedImage: _pi,
        imageMask: _im,
        isolation: _iso,
        ...metaOnly
      } = productDraft;
      window.sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(metaOnly));
    } catch {
      // ignore storage quota limits
    }
  }, [productDraft, editKey, publishedProduct]);

  // Edit existing product mode (?edit=<slug-or-id>)
  useEffect(() => {
    if (!editKey) {
      setEditingProduct(null);
      return;
    }
    const found = getProductByKey(editKey);
    if (!found) return;
    setEditingProduct(found);
    const dims = parseDimensions(found.dimensions);
    const wt = parseWeight(found.weight);
    const primaryUrl = found.image || found.images?.[0] || null;
    const existingImgObj = primaryUrl
      ? {
          id: `existing-${found.dbId}`,
          name: `${found.slug || 'product'}.jpg`,
          url: primaryUrl,
          size: 'Existing listing photo',
          resolution: '',
          existing: true,
          storagePath: found.imageRecords?.[0]?.storage_path || null,
          isStudioProcessed: Boolean(found.imageRecords?.[0]?.is_studio_processed),
        }
      : null;

    setProductDraft({
      ...INITIAL_DRAFT,
      originalImage: existingImgObj,
      processedImage: existingImgObj,
      productName: found.name || '',
      category: found.category || '',
      categoryDbId: found.categoryDbId || '',
      subcategory: found.subcategory || '',
      subcategoryDbId: found.subcategoryDbId || '',
      craftTechnique: found.craftTechnique || found.craftType || 'Handwoven',
      color: found.color || '',
      material: found.material || '',
      englishDescription: found.description || '',
      hindiDescription: '',
      price: String(found.price ?? ''),
      unitLabel: found.unitLabel || 'piece',
      MOQ: String(found.moq ?? 1),
      stock: String(found.stock ?? 0),
      origin: found.location || '',
      artisanRegion: found.region || 'West India',
      productionTime: found.productionTime || '5–7 days',
      customization: Boolean(found.customizationAvailable),
      customizationNotes: found.customizationNotes || '',
      careInstructions: found.careInstructions || '',
      length: dims.length,
      width: dims.width,
      height: dims.height,
      weight: wt.weight,
      weightUnit: wt.weightUnit,
    });
    setCompletedSteps([1, 2, 3]);
    setMaxUnlockedStep(5);
    setCurrentStep(4);
  }, [editKey, getProductByKey]);

  const markCompleted = (stepId) => {
    setCompletedSteps((prev) => (prev.includes(stepId) ? prev : [...prev, stepId]));
    setMaxUnlockedStep((prev) => Math.max(prev, Math.min(5, stepId + 1)));
  };

  const activeFinalImage = productDraft.processedImage || productDraft.originalImage || null;

  /* ------------------------- STEP 1: Upload Photo ------------------------- */
  const handleFileUpload = (file) => {
    setUploadError('');
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setUploadError('Please upload a JPG, PNG, or WEBP image file.');
      return;
    }
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
      setUploadError(`Image exceeds ${MAX_IMAGE_MB} MB. Please choose a smaller photo.`);
      return;
    }

    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;

    const imgObj = {
      id: `upload-${Date.now()}`,
      name: file.name,
      size: file.size < 1024 * 1024 ? `${Math.round(file.size / 1024)} KB` : `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
      resolution: 'Reading…',
      url,
      file,
    };

    const probe = new Image();
    probe.onload = () => {
      setProductDraft((prev) =>
        prev.originalImage?.url === url
          ? { ...prev, originalImage: { ...prev.originalImage, resolution: `${probe.naturalWidth} × ${probe.naturalHeight} px` } }
          : prev
      );
    };
    probe.src = url;

    setProductDraft((prev) => ({
      ...prev,
      originalImage: imgObj,
      processedImage: null,
      imageMask: null,
      isolation: null,
      usedOriginalOnly: false,
    }));
    markCompleted(1);
  };

  const handleRemoveUploadedImage = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setProductDraft((prev) => ({
      ...prev,
      originalImage: null,
      processedImage: null,
      imageMask: null,
      isolation: null,
      usedOriginalOnly: false,
    }));
    setCompletedSteps((prev) => prev.filter((id) => id !== 1 && id !== 2));
    setUploadError('');
  };

  const handleContinueFromStep1 = () => {
    if (!productDraft.originalImage?.url) {
      setUploadError('Please upload a product photo before continuing.');
      return;
    }
    markCompleted(1);
    setCurrentStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /* -------------------- STEP 3: Map Cataloger -> Draft -------------------- */
  const handleConfirmCatalog = ({ sourceLanguage, rawTranscript, facts, output, extractionMode }) => {
    const dims = parseDimensions(facts?.dimensions);
    const wt = parseWeight(facts?.weight);

    // Match extracted category name to live Supabase categories cleanly
    let matchedCategory = productDraft.category;
    let matchedCategoryDbId = productDraft.categoryDbId;
    if (facts?.category) {
      const target = String(facts.category).toLowerCase();
      const hit = categories.find(
        (c) =>
          c.name.toLowerCase() === target ||
          c.shortName.toLowerCase() === target ||
          c.name.toLowerCase().includes(target) ||
          target.includes(c.shortName.toLowerCase())
      );
      if (hit) {
        matchedCategory = hit.name;
        matchedCategoryDbId = hit.dbId;
      } else if (!matchedCategory) {
        matchedCategory = facts.category;
      }
    }

    setProductDraft((prev) => ({
      ...prev,
      sourceLanguage,
      transcript: rawTranscript,
      catalogFacts: facts,
      catalogOutput: output,
      extractionMode,
      productName: facts?.productName || facts?.productTypeEn || output?.en?.title || prev.productName,
      category: matchedCategory,
      categoryDbId: matchedCategoryDbId,
      subcategory: facts?.subcategory || prev.subcategory,
      material: facts?.material?.length
        ? formatMaterialValue(facts.material)
        : prev.material,
      craftTechnique: facts?.craftTechnique || prev.craftTechnique,
      color: facts?.color?.length ? facts.color.join(', ') : prev.color,
      dimensions: facts?.dimensions || prev.dimensions,
      length: dims.length || prev.length,
      width: dims.width || prev.width,
      height: dims.height || prev.height,
      weight: wt.weight || prev.weight,
      weightUnit: wt.weight ? wt.weightUnit : prev.weightUnit,
      origin: facts?.origin || prev.origin || user?.location || '',
      artisanRegion: facts?.artisanRegion || prev.artisanRegion,
      productionTime: facts?.productionTime || prev.productionTime,
      price: facts?.price !== null && facts?.price !== undefined ? String(facts.price) : prev.price,
      MOQ: facts?.minimumOrderQuantity !== null && facts?.minimumOrderQuantity !== undefined ? String(facts.minimumOrderQuantity) : prev.MOQ,
      stock: facts?.stock !== null && facts?.stock !== undefined ? String(facts.stock) : prev.stock,
      careInstructions: facts?.careInstructions || prev.careInstructions,
      englishDescription: output?.en?.description || prev.englishDescription,
      hindiDescription: output?.hi?.description || prev.hindiDescription,
    }));

    markCompleted(3);
    setMaterialEditedManually(false);
    setCurrentStep(4);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /* -------------------- STEP 4: Details & Pricing Helpers ----------------- */
  const productFormState = useMemo(
    () => ({
      name: productDraft.productName,
      category: productDraft.category,
      categoryDbId: productDraft.categoryDbId,
      subcategory: productDraft.subcategory,
      subcategoryDbId: productDraft.subcategoryDbId,
      craftType: productDraft.craftTechnique,
      color: productDraft.color,
      description: productDraft.englishDescription,
      material: productDraft.material,
      price: productDraft.price,
      unitLabel: productDraft.unitLabel,
      moq: productDraft.MOQ,
      stock: productDraft.stock,
      origin: productDraft.origin,
      region: productDraft.artisanRegion,
      productionTime: productDraft.productionTime,
      customizationAvailable: productDraft.customization,
      customizationNotes: productDraft.customizationNotes,
      careInstructions: productDraft.careInstructions,
      length: productDraft.length,
      width: productDraft.width,
      height: productDraft.height,
      weight: productDraft.weight,
      weightUnit: productDraft.weightUnit,
    }),
    [productDraft]
  );

  const FIELD_MAP = {
    name: 'productName',
    craftType: 'craftTechnique',
    description: 'englishDescription',
    moq: 'MOQ',
    region: 'artisanRegion',
    customizationAvailable: 'customization',
  };

  const handleFormChange = (field, value) => {
    const draftKey = FIELD_MAP[field] || field;
    if (field === 'material') {
      setMaterialEditedManually(Boolean(String(value || '').trim()));
    }
    setProductDraft((prev) => {
      const next = { ...prev, [draftKey]: value };
      // If artisan edits description and hasn't manually overridden material, auto-detect from text
      if (field === 'description' && !materialEditedManually) {
        const detected = extractMaterialsFromText(value);
        if (detected.formatted) {
          next.material = detected.formatted;
        }
      }
      return next;
    });
    setDraftSavedNotice('');
    if (formErrors[field]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const totalCost = useMemo(
    () =>
      (Number(productDraft.costs.material) || 0) +
      (Number(productDraft.costs.labour) || 0) +
      (Number(productDraft.costs.packaging) || 0) +
      (Number(productDraft.costs.other) || 0),
    [productDraft.costs]
  );

  const handleCalculateSuggestedPrice = () => {
    if (totalCost <= 0) {
      setPricingError('Enter raw material or labour cost first to calculate a transparent suggested price.');
      return;
    }
    setPricingError('');
    setIsCalculatingPrice(true);
    setTimeout(() => {
      const benchmark = computeCatalogBenchmark(
        { category: productDraft.category, region: productDraft.artisanRegion },
        catalogProducts
      );
      const rec = computeTransparentRecommendation(
        totalCost,
        productDraft.pricingQuality,
        productDraft.pricingComplexity,
        benchmark
      );
      setProductDraft((prev) => ({
        ...prev,
        suggestedPriceInfo: rec,
        price: prev.price ? prev.price : String(rec?.recommended || ''),
      }));
      setIsCalculatingPrice(false);
    }, 250);
  };

  const handleGenerateFactualDescription = () => {
    setIsGeneratingDesc(true);
    setTimeout(() => {
      const parts = [];
      if (productDraft.productName.trim()) parts.push(`${productDraft.productName.trim()}.`);
      if (productDraft.craftTechnique.trim()) parts.push(`Technique: ${productDraft.craftTechnique.trim()}.`);
      if (productDraft.material.trim()) parts.push(`Material: ${productDraft.material.trim()}.`);
      if (productDraft.color.trim()) parts.push(`Color: ${productDraft.color.trim()}.`);
      if (productDraft.origin.trim()) parts.push(`Origin: ${productDraft.origin.trim()}.`);
      if (productDraft.productionTime.trim()) parts.push(`Production time: ${productDraft.productionTime.trim()}.`);
      if (productDraft.careInstructions.trim()) parts.push(`Care: ${productDraft.careInstructions.trim()}.`);

      if (parts.length > 0) {
        setProductDraft((prev) => ({ ...prev, englishDescription: parts.join(' ') }));
        setFormErrors((prev) => {
          const next = { ...prev };
          delete next.description;
          return next;
        });
      }
      setIsGeneratingDesc(false);
    }, 220);
  };

  const validateDetails = ({ isDraft = false } = {}) => {
    const errs = {};
    if (!productDraft.productName.trim()) errs.name = 'Enter a clear product name.';
    if (!productDraft.category) errs.category = 'Choose a category for this product.';
    if (!isDraft) {
      if (!productDraft.material.trim()) errs.material = 'Specify the primary material.';
      if (!productDraft.englishDescription.trim() || productDraft.englishDescription.trim().length < 15) {
        errs.description = 'Add a clear description (at least 15 characters).';
      }
      const p = Number(productDraft.price);
      if (!Number.isFinite(p) || p <= 0) errs.price = 'Enter a valid selling price greater than ₹0.';
      const m = Number(productDraft.MOQ);
      if (!Number.isInteger(m) || m < 1) errs.moq = 'MOQ must be at least 1.';
      const s = Number(productDraft.stock);
      if (!Number.isInteger(s) || s < 0) errs.stock = 'Stock cannot be negative.';
    }
    setFormErrors(errs);
    return errs;
  };

  const handleContinueFromStep4 = () => {
    const errs = validateDetails({ isDraft: false });
    if (Object.keys(errs).length > 0) return;
    markCompleted(4);
    setCurrentStep(5);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /* ----------------------- STEP 5: Publish / Draft ------------------------ */
  const handlePersistProduct = async (status = 'published') => {
    setPublishError('');
    setDraftSavedNotice('');
    const isDraft = status === 'draft';
    const errs = validateDetails({ isDraft });
    if (Object.keys(errs).length > 0) {
      setCurrentStep(4);
      return;
    }

    if (!isAuthenticated || !user?.artisanDbId) {
      setPublishError('Sign in with an artisan account to publish this product to KalaSangam.');
      return;
    }

    const catMatch =
      categories.find(
        (c) =>
          c.dbId === productDraft.categoryDbId ||
          c.name.toLowerCase() === String(productDraft.category).toLowerCase() ||
          c.shortName.toLowerCase() === String(productDraft.category).toLowerCase() ||
          c.slug === productDraft.category
      ) || categories[0];

    if (!catMatch?.dbId) {
      setPublishError('Categories are still loading. Please try again in a moment.');
      return;
    }

    const dims = [productDraft.length, productDraft.width, productDraft.height].filter(Boolean).join(' × ');
    const weight = productDraft.weight ? `${productDraft.weight}${productDraft.weightUnit || 'g'}` : null;

    setPublishing(true);
    try {
      const uploadedImages = [];
      const img = activeFinalImage;
      if (img) {
        if (img.blob) {
          const { publicUrl, storagePath } = await uploadProductImage(
            user.id,
            productDraft.productName || 'product',
            img.blob,
            img.name || 'studio-product.png'
          );
          uploadedImages.push({
            url: publicUrl,
            storagePath,
            isStudioProcessed: Boolean(img.isStudioProcessed),
          });
        } else if (img.file) {
          const { publicUrl, storagePath } = await uploadProductImage(
            user.id,
            productDraft.productName || 'product',
            img.file,
            img.name
          );
          uploadedImages.push({
            url: publicUrl,
            storagePath,
            isStudioProcessed: Boolean(img.isStudioProcessed),
          });
        } else if (img.url && img.url.startsWith('data:image/')) {
          const blob = await fetch(img.url).then((r) => r.blob());
          const { publicUrl, storagePath } = await uploadProductImage(
            user.id,
            productDraft.productName || 'studio-product',
            blob,
            img.name || 'studio-product.png'
          );
          uploadedImages.push({
            url: publicUrl,
            storagePath,
            isStudioProcessed: Boolean(img.isStudioProcessed),
          });
        } else if (img.existing && img.url) {
          uploadedImages.push({
            url: img.url,
            storagePath: img.storagePath || null,
            isStudioProcessed: Boolean(img.isStudioProcessed),
          });
        }
      }

      if (editingProduct?.dbId) {
        const updated = await updateProduct(editingProduct.dbId, {
          category_id: catMatch.dbId,
          subcategory_id: productDraft.subcategoryDbId || null,
          name: productDraft.productName.trim(),
          description: productDraft.englishDescription.trim(),
          material: productDraft.material.trim(),
          craft_technique: productDraft.craftTechnique || 'Handmade',
          color: productDraft.color.trim() || null,
          dimensions: dims ? `${dims} cm` : null,
          weight,
          origin: productDraft.origin.trim() || user.location || null,
          region: productDraft.artisanRegion || 'West India',
          price: Number(productDraft.price) || 0,
          currency: 'INR',
          unit_label: productDraft.unitLabel || 'piece',
          moq: Math.max(1, Number(productDraft.MOQ) || 1),
          stock: Math.max(0, Number(productDraft.stock) || 0),
          production_time: productDraft.productionTime.trim() || '5–7 days',
          customization_available: Boolean(productDraft.customization),
          customization_notes: productDraft.customizationNotes.trim() || null,
          care_instructions: productDraft.careInstructions.trim() || null,
          status,
        });
        setPublishedProduct(updated || editingProduct);
        markCompleted(5);
        return;
      }

      const created = await createProduct({
        sellerUserId: user.id,
        artisanDbId: user.artisanDbId,
        categoryDbId: catMatch.dbId,
        subcategoryDbId: productDraft.subcategoryDbId || null,
        name: productDraft.productName.trim(),
        description: productDraft.englishDescription.trim(),
        material: productDraft.material.trim(),
        craftTechnique: productDraft.craftTechnique || 'Handmade',
        color: productDraft.color.trim() || null,
        dimensions: dims ? `${dims} cm` : null,
        weight,
        origin: productDraft.origin.trim() || user.location || null,
        city: user.contact?.city || null,
        state: user.contact?.state || null,
        region: productDraft.artisanRegion || 'West India',
        price: Number(productDraft.price) || 0,
        unitLabel: productDraft.unitLabel || 'piece',
        moq: Math.max(1, Number(productDraft.MOQ) || 1),
        stock: Math.max(0, Number(productDraft.stock) || 0),
        productionTime: productDraft.productionTime.trim() || '5–7 days',
        careInstructions: productDraft.careInstructions.trim() || null,
        imageUrls: uploadedImages,
        status,
      });

      try {
        window.sessionStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch {
        // ignore
      }

      if (isDraft) {
        setDraftSavedNotice('Draft saved to KalaBackend. You can continue editing or publish from My Products.');
      } else {
        setPublishedProduct(created);
        markCompleted(5);
      }
    } catch (err) {
      setPublishError(err?.message || 'Could not save product. Please try again.');
    } finally {
      setPublishing(false);
    }
  };

  const handleResetForNewProduct = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    try {
      window.sessionStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // ignore
    }
    setProductDraft(INITIAL_DRAFT);
    setEditingProduct(null);
    setPublishedProduct(null);
    setCompletedSteps([]);
    setMaxUnlockedStep(1);
    setCurrentStep(1);
    setFormErrors({});
    setUploadError('');
    setPublishError('');
    setDraftSavedNotice('');
  };

  const handleStepSelect = (stepId) => {
    if (stepId > maxUnlockedStep) return;
    setCurrentStep(stepId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <DashboardLayout
      title={editingProduct ? 'Edit Product' : t('cataloger.addProductTitle')}
      subtitle={editingProduct ? `Updating ${editingProduct.name}` : 'Guided 5-step journey to publish your handmade craft'}
    >
      <div className="space-y-6 lg:space-y-7 pb-10">
        {/* Breadcrumb */}
        <FadeUp className="flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-medium text-[#7A6F62] sm:text-[13px]">
            <Link to="/dashboard" className="transition hover:text-[#1E1A16]">
              {t('nav.dashboard')}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-[#A79B8A]" aria-hidden="true" />
            <Link to="/my-products" className="transition hover:text-[#1E1A16]">
              {t('nav.myProducts')}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-[#A79B8A]" aria-hidden="true" />
            <span className="font-semibold text-[#1E1A16]">
              {editingProduct ? 'Edit Product' : t('nav.addProduct')}
            </span>
          </nav>

          <Button to="/my-products" variant="ghost" size="sm" leftIcon={ArrowLeft}>
            Back to My Products
          </Button>
        </FadeUp>

        {/* Progressive 5-step indicator */}
        {!publishedProduct && (
          <StepIndicator
            steps={PROGRESSIVE_STEPS}
            currentStep={currentStep}
            maxUnlockedStep={maxUnlockedStep}
            completedSteps={completedSteps}
            onStepSelect={handleStepSelect}
          />
        )}

        <AnimatePresence mode="wait">
          {/* ===================== PUBLISHED SUCCESS STATE ===================== */}
          {publishedProduct ? (
            <motion.section
              key="published-success"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
              className="mx-auto max-w-2xl rounded-[28px] border border-[#C5D8D0] bg-gradient-to-br from-[#F2F7F4] via-white to-[#FAF7F2] p-8 text-center shadow-[0_24px_60px_-28px_rgba(31,59,52,0.2)] sm:p-12"
            >
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#1F3B34] text-white">
                <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
              </span>
              <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#1F3B34]">
                Published Live
              </p>
              <h2 className="mt-2 font-display text-3xl font-medium tracking-[-0.025em] text-[#1E1A16] sm:text-4xl">
                Your product is now live on KalaSangam.
              </h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#52493F]">
                <strong>{publishedProduct.name || productDraft.productName}</strong> is saved to KalaBackend and ready for buyers to discover.
              </p>

              {activeFinalImage?.url && (
                <div className="mx-auto mt-6 h-40 w-40 overflow-hidden rounded-2xl border border-[#E8E0D4] bg-white p-2 shadow-sm">
                  <img
                    src={activeFinalImage.url}
                    alt={publishedProduct.name || productDraft.productName}
                    className="h-full w-full rounded-xl object-contain"
                  />
                </div>
              )}

              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                <Button
                  to={`/marketplace/product/${publishedProduct.slug || publishedProduct.id}`}
                  variant="primary"
                  size="lg"
                  leftIcon={Store}
                  className="w-full"
                >
                  View Product
                </Button>
                <Button
                  to="/marketplace"
                  variant="secondary"
                  size="lg"
                  rightIcon={ArrowRight}
                  className="w-full"
                >
                  Go to Marketplace
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  leftIcon={PlusCircle}
                  onClick={handleResetForNewProduct}
                  className="w-full"
                >
                  Add Another Product
                </Button>
                <Button
                  to="/dashboard"
                  variant="ghost"
                  size="md"
                  leftIcon={LayoutDashboard}
                  className="w-full"
                >
                  Go to Dashboard
                </Button>
              </div>
            </motion.section>
          ) : currentStep === 1 ? (
            /* ================= STEP 1: UPLOAD PRODUCT IMAGE ================= */
            <motion.section
              key="step-1"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
              className="mx-auto max-w-3xl space-y-6"
            >
              <div className="text-center">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B8502C]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Step 01 · Start with Photo
                </p>
                <h2 className="mt-2 font-display text-3xl font-medium tracking-[-0.025em] text-[#1E1A16] sm:text-[40px]">
                  Start with your product photo
                </h2>
                <p className="mx-auto mt-2 max-w-xl text-[15px] leading-relaxed text-[#52493F]">
                  Upload a clear photo of your handmade product. We&apos;ll help you make it marketplace-ready.
                </p>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileUpload(file);
                  e.target.value = '';
                }}
              />

              {!productDraft.originalImage?.url ? (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    handleFileUpload(e.dataTransfer.files?.[0]);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  aria-label="Upload product photo"
                  className={cn(
                    'flex min-h-[340px] cursor-pointer flex-col items-center justify-center rounded-[28px] border-2 border-dashed px-6 py-12 text-center transition-all duration-300',
                    isDragging
                      ? 'border-[#B8502C] bg-[#FCF3EE] shadow-[0_0_0_6px_rgba(184,80,44,0.08)]'
                      : 'border-[#D9CBB6] bg-white hover:border-[#B8502C]/65 hover:bg-[#FCF9F5]'
                  )}
                >
                  <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FCF4F0] text-[#B8502C] shadow-[0_10px_24px_-14px_rgba(184,80,44,0.45)]">
                    <Upload className="h-7 w-7" strokeWidth={1.75} aria-hidden="true" />
                  </span>

                  <h3 className="mt-5 font-display text-2xl font-medium text-[#1E1A16]">
                    Drag &amp; drop your product photo
                  </h3>
                  <p className="mt-2 max-w-md text-sm text-[#52493F]">
                    Or browse from your phone or computer. Clear daylight photos give the best results.
                  </p>

                  <span className="mt-6 inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#B8502C] px-7 text-sm font-semibold text-white transition hover:bg-[#963E1F]">
                    <ImageIcon className="h-4 w-4" aria-hidden="true" />
                    Upload from Device
                  </span>

                  <p className="mt-4 text-xs text-[#7A6F62]">
                    Supported formats: JPG, PNG, WEBP · Up to {MAX_IMAGE_MB} MB
                  </p>
                </div>
              ) : (
                <div className="space-y-5 rounded-[28px] border border-[#C5D8D0] bg-white p-6 shadow-[0_16px_42px_-26px_rgba(30,26,22,0.16)] sm:p-8">
                  <div
                    role="status"
                    className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#E2ECE8]/85 px-4 py-3 text-sm font-semibold text-[#1F3B34]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                      Product photo uploaded
                    </span>
                    <span className="text-xs font-medium opacity-85">
                      {productDraft.originalImage.resolution} {productDraft.originalImage.size ? `· ${productDraft.originalImage.size}` : ''}
                    </span>
                  </div>

                  <div className="mx-auto max-w-md overflow-hidden rounded-2xl border border-[#E8E0D4] bg-[#FAF7F2] p-3">
                    <img
                      src={productDraft.originalImage.url}
                      alt={productDraft.originalImage.name}
                      className="max-h-[340px] w-full rounded-xl object-contain"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      size="md"
                      leftIcon={ImagePlus}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      Replace Image
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="md"
                      leftIcon={Trash2}
                      onClick={handleRemoveUploadedImage}
                    >
                      Remove / Reset
                    </Button>
                  </div>
                </div>
              )}

              {uploadError && (
                <p role="alert" className="rounded-2xl border border-[#F0C7BC] bg-[#FCF1EE] px-4 py-3 text-center text-xs font-semibold text-[#963E1F]">
                  {uploadError}
                </p>
              )}

              <div className="flex justify-center pt-2">
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  rightIcon={ArrowRight}
                  disabled={!productDraft.originalImage?.url}
                  onClick={handleContinueFromStep1}
                  className="min-w-[260px]"
                >
                  Continue to AI Image Studio
                </Button>
              </div>
            </motion.section>
          ) : currentStep === 2 ? (
            /* =================== STEP 2: AI IMAGE STUDIO =================== */
            <motion.section
              key="step-2"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
              className="space-y-5"
            >
              <div>
                <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B8502C]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Step 02 · AI Image Studio
                </p>
                <h2 className="mt-1 font-display text-3xl font-medium tracking-[-0.025em] text-[#1E1A16]">
                  Polish your product photo
                </h2>
                <p className="mt-1 text-sm text-[#52493F]">
                  Your uploaded photo is loaded below. Remove the background with BiRefNet, pick a studio backdrop, adjust Natural Shadow, lighting, position, and scale.
                </p>
              </div>

              <ImageStudioWorkspace
                embedded
                initialImage={productDraft.originalImage}
                initialIsolation={productDraft.isolation}
                initialSettings={productDraft.studioSettings}
                allowOriginalContinue
                completeLabel="Continue to AI Cataloger"
                onBack={() => setCurrentStep(1)}
                onReplaceOriginal={(nextImg) => {
                  setProductDraft((prev) => ({
                    ...prev,
                    originalImage: nextImg,
                    processedImage: null,
                    isolation: null,
                    usedOriginalOnly: false,
                  }));
                }}
                onStateChange={({ image, isolation, settings }) => {
                  setProductDraft((prev) => ({
                    ...prev,
                    originalImage: image || prev.originalImage,
                    isolation,
                    imageMask: isolation?.maskDataUrl || null,
                    studioSettings: settings,
                  }));
                }}
                onComplete={({ processedImage, isolation, settings, usedOriginalOnly }) => {
                  setProductDraft((prev) => ({
                    ...prev,
                    processedImage,
                    isolation,
                    imageMask: isolation?.maskDataUrl || null,
                    studioSettings: settings,
                    usedOriginalOnly,
                  }));
                  markCompleted(2);
                  setCurrentStep(3);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </motion.section>
          ) : currentStep === 3 ? (
            /* =================== STEP 3: AI AUTO-CATALOGER ================= */
            <motion.section
              key="step-3"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
              className="space-y-5"
            >
              <div>
                <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1F3B34]">
                  <Sparkles className="h-3.5 w-3.5 text-[#B8502C]" aria-hidden="true" />
                  Step 03 · AI Auto-Cataloger
                </p>
                <h2 className="mt-1 font-display text-3xl font-medium tracking-[-0.025em] text-[#1E1A16]">
                  Describe your product naturally
                </h2>
                <p className="mt-1 text-sm text-[#52493F]">
                  Speak in your own language. KalaSangam will turn your description into professional product content.
                </p>
              </div>

              <AutoCatalogerWorkspace
                embedded
                previewImage={activeFinalImage}
                initialDraft={{
                  sourceLanguage: productDraft.sourceLanguage,
                  rawTranscript: productDraft.transcript,
                  facts: productDraft.catalogFacts,
                  output: productDraft.catalogOutput,
                  extractionMode: productDraft.extractionMode,
                }}
                onBack={() => setCurrentStep(2)}
                onStateChange={({ sourceLanguage, rawTranscript, facts, output, extractionMode }) => {
                  setProductDraft((prev) => ({
                    ...prev,
                    sourceLanguage,
                    transcript: rawTranscript,
                    catalogFacts: facts,
                    catalogOutput: output,
                    extractionMode,
                  }));
                }}
                onConfirm={handleConfirmCatalog}
                confirmLabel="Continue to Product Details"
              />
            </motion.section>
          ) : currentStep === 4 ? (
            /* ============= STEP 4: PRODUCT DETAILS & PRICING =============== */
            <motion.section
              key="step-4"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
              className="space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7D5B26]">
                    <Sparkles className="h-3.5 w-3.5 text-[#B8502C]" aria-hidden="true" />
                    Step 04 · Product Details &amp; Pricing
                  </p>
                  <h2 className="mt-1 font-display text-3xl font-medium tracking-[-0.025em] text-[#1E1A16]">
                    Confirm details &amp; set your price
                  </h2>
                  <p className="mt-1 text-sm text-[#52493F]">
                    Pre-filled from your Auto-Cataloger output where available. Edit any field and review a transparent suggested price.
                  </p>
                </div>

                {activeFinalImage?.url && (
                  <div className="flex items-center gap-3 rounded-2xl border border-[#E8E0D4] bg-white px-3.5 py-2.5">
                    <img
                      src={activeFinalImage.url}
                      alt={productDraft.productName || 'Product'}
                      className="h-12 w-12 rounded-xl bg-[#F2ECE1] object-contain"
                    />
                    <div className="text-xs">
                      <p className="font-semibold text-[#1E1A16]">Listing image</p>
                      <p className="text-[11px] text-[#7A6F62]">
                        {activeFinalImage.isStudioProcessed ? 'AI Studio Processed' : 'Original Image'}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid items-start gap-6 lg:grid-cols-12">
                {/* Left: Product Details Form + Hindi Description */}
                <div className="space-y-6 lg:col-span-8">
                  <ProductForm
                    form={productFormState}
                    errors={formErrors}
                    categories={categories}
                    onChange={handleFormChange}
                    onGenerateDescription={handleGenerateFactualDescription}
                    isGeneratingDesc={isGeneratingDesc}
                  />

                  <section className="rounded-[24px] border border-[#E8E0D4] bg-white p-5 sm:p-6">
                    <label className="block">
                      <span className="mb-1.5 block text-[13px] font-semibold text-[#1E1A16]">
                        Hindi Description (हिन्दी — optional)
                      </span>
                      <textarea
                        rows={3}
                        value={productDraft.hindiDescription}
                        onChange={(e) => setProductDraft((prev) => ({ ...prev, hindiDescription: e.target.value }))}
                        placeholder="Auto-filled when generated by AI Auto-Cataloger."
                        className="w-full rounded-2xl border border-[#E2D8C7] bg-[#FAF7F2]/60 px-4 py-3 text-sm leading-relaxed text-[#1E1A16] focus:border-[#B8502C] focus:bg-white focus:outline-none"
                      />
                    </label>
                  </section>
                </div>

                {/* Right: Integrated Transparent Pricing Assistant */}
                <aside className="space-y-4 lg:col-span-4 lg:sticky lg:top-6">
                  <CostBreakdown
                    costs={productDraft.costs}
                    totalCost={totalCost}
                    error={pricingError}
                    onChange={(field, val) => {
                      setProductDraft((prev) => ({
                        ...prev,
                        costs: { ...prev.costs, [field]: val },
                      }));
                      setPricingError('');
                    }}
                  />

                  <section className="space-y-4 rounded-[24px] border border-[#E8E0D4] bg-white p-5">
                    <div className="flex items-center gap-2">
                      <Calculator className="h-4 w-4 text-[#B8502C]" aria-hidden="true" />
                      <h3 className="font-display text-xl font-medium text-[#1E1A16]">
                        Suggested Price
                      </h3>
                    </div>

                    <Button
                      type="button"
                      variant="secondary"
                      size="md"
                      loading={isCalculatingPrice}
                      onClick={handleCalculateSuggestedPrice}
                      className="w-full"
                    >
                      {isCalculatingPrice ? 'Calculating suggested price...' : 'Calculate Suggested Price'}
                    </Button>

                    {productDraft.suggestedPriceInfo && (
                      <div className="space-y-3 rounded-2xl border border-[#CADBD4] bg-[#F1F6F4] p-4 text-xs">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-semibold text-[#1F3B34]">Suggested</span>
                          <span className="font-display text-2xl font-medium text-[#1F3B34]">
                            {formatINR(productDraft.suggestedPriceInfo.recommended)}
                          </span>
                        </div>
                        <p className="text-[#52493F]">
                          Recommended range:{' '}
                          <strong>
                            {formatINR(productDraft.suggestedPriceInfo.rangeMin)} – {formatINR(productDraft.suggestedPriceInfo.rangeMax)}
                          </strong>
                        </p>
                        {productDraft.suggestedPriceInfo.marketAvg !== null && (
                          <p className="text-[#52493F]">
                            Catalog average ({productDraft.suggestedPriceInfo.sampleCount} live listings):{' '}
                            <strong>{formatINR(productDraft.suggestedPriceInfo.marketAvg)}</strong>
                          </p>
                        )}
                        <p className="text-[11px] text-[#7A6F62]">
                          Estimate based on {productDraft.suggestedPriceInfo.basisLabel}. Not a guaranteed market price — you control the final selling price.
                        </p>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            handleFormChange('price', String(productDraft.suggestedPriceInfo.recommended))
                          }
                          className="w-full"
                        >
                          Use {formatINR(productDraft.suggestedPriceInfo.recommended)}
                        </Button>
                      </div>
                    )}
                  </section>
                </aside>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] border border-[#E8E0D4] bg-white px-5 py-4">
                <Button type="button" variant="ghost" size="md" leftIcon={ArrowLeft} onClick={() => setCurrentStep(3)}>
                  Back to AI Cataloger
                </Button>
                <Button type="button" variant="primary" size="lg" rightIcon={ArrowRight} onClick={handleContinueFromStep4}>
                  Continue to Review &amp; Publish
                </Button>
              </div>
            </motion.section>
          ) : (
            /* ================== STEP 5: REVIEW & PUBLISH =================== */
            <motion.section
              key="step-5"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
              className="mx-auto max-w-4xl space-y-6"
            >
              <div>
                <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1F3B34]">
                  <Sparkles className="h-3.5 w-3.5 text-[#B8502C]" aria-hidden="true" />
                  Step 05 · Review &amp; Publish
                </p>
                <h2 className="mt-1 font-display text-3xl font-medium tracking-[-0.025em] text-[#1E1A16] sm:text-[38px]">
                  Review your product
                </h2>
                <p className="mt-1 text-sm text-[#52493F]">
                  Verify your photo, catalog content, price, and inventory before publishing live.
                </p>
              </div>

              <div className="grid gap-6 rounded-[28px] border border-[#E8E0D4] bg-white p-6 shadow-[0_18px_46px_-26px_rgba(30,26,22,0.16)] md:grid-cols-12 sm:p-8">
                {/* Final Product Image */}
                <div className="space-y-3 md:col-span-5">
                  <div className="aspect-square overflow-hidden rounded-2xl border border-[#E8E0D4] bg-[#FAF7F2] p-3">
                    {activeFinalImage?.url ? (
                      <img
                        src={activeFinalImage.url}
                        alt={productDraft.productName}
                        className="h-full w-full rounded-xl object-contain"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-[#7A6F62]">
                        No product photo
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <Badge tone={activeFinalImage?.isStudioProcessed ? 'forest' : 'neutral'}>
                      {activeFinalImage?.isStudioProcessed
                        ? 'AI Studio Processed'
                        : 'Original Image (unprocessed)'}
                    </Badge>
                    <button
                      type="button"
                      onClick={() => setCurrentStep(2)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#963E1F] hover:underline cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      Edit Image
                    </button>
                  </div>
                </div>

                {/* Product Summary */}
                <div className="space-y-5 md:col-span-7">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B8502C]">
                      {productDraft.category}
                      {productDraft.subcategory ? ` › ${productDraft.subcategory}` : ''}
                    </p>
                    <h3 className="mt-1 font-display text-3xl font-medium text-[#1E1A16]">
                      {productDraft.productName}
                    </h3>
                    <p className="mt-2 font-display text-2xl font-medium text-[#1F3B34]">
                      {formatINR(Number(productDraft.price) || 0)}{' '}
                      <span className="text-xs font-sans font-normal text-[#7A6F62]">
                        / {productDraft.unitLabel || 'piece'} · {productDraft.currency}
                      </span>
                    </p>
                  </div>

                  <p className="text-sm leading-relaxed text-[#52493F]">
                    {productDraft.englishDescription}
                  </p>

                  {productDraft.hindiDescription && (
                    <div className="rounded-xl bg-[#FAF7F2] px-4 py-3 text-xs leading-relaxed text-[#52493F]">
                      <p className="mb-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#7A6F62]">
                        Hindi Description
                      </p>
                      <p>{productDraft.hindiDescription}</p>
                    </div>
                  )}

                  <dl className="grid grid-cols-2 gap-3 border-t border-[#F2ECE1] pt-4 text-xs sm:grid-cols-3">
                    {[
                      ['Material', productDraft.material || '—'],
                      ['Craft', productDraft.craftTechnique || '—'],
                      ['Stock', `${productDraft.stock} units`],
                      ['MOQ', `${productDraft.MOQ} min`],
                      ['Region / Origin', productDraft.origin || productDraft.artisanRegion || '—'],
                      ['Artisan', user?.name || 'Artisan Account'],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <dt className="text-[#7A6F62]">{label}</dt>
                        <dd className="mt-0.5 font-semibold text-[#1E1A16]">{value}</dd>
                      </div>
                    ))}
                  </dl>

                  <div className="flex flex-wrap gap-2 border-t border-[#F2ECE1] pt-4">
                    <Button type="button" variant="outline" size="sm" leftIcon={Edit3} onClick={() => setCurrentStep(2)}>
                      Edit Image
                    </Button>
                    <Button type="button" variant="outline" size="sm" leftIcon={Edit3} onClick={() => setCurrentStep(3)}>
                      Edit Catalog
                    </Button>
                    <Button type="button" variant="outline" size="sm" leftIcon={Edit3} onClick={() => setCurrentStep(4)}>
                      Edit Details
                    </Button>
                  </div>
                </div>
              </div>

              {publishError && (
                <p role="alert" className="rounded-2xl border border-[#F0C7BC] bg-[#FCF1EE] px-4 py-3 text-xs font-semibold text-[#963E1F]">
                  {publishError}
                </p>
              )}
              {draftSavedNotice && (
                <p role="status" className="rounded-2xl border border-[#C5D8D0] bg-[#E2ECE8]/80 px-4 py-3 text-xs font-semibold text-[#1F3B34]">
                  {draftSavedNotice}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] border border-[#E8E0D4] bg-white px-5 py-4">
                <Button type="button" variant="ghost" size="md" leftIcon={ArrowLeft} onClick={() => setCurrentStep(4)}>
                  Back to Details
                </Button>
                <div className="flex flex-wrap gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    disabled={publishing}
                    onClick={() => handlePersistProduct('draft')}
                  >
                    Save as Draft
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="lg"
                    loading={publishing}
                    onClick={() => handlePersistProduct('published')}
                  >
                    {publishing ? 'Publishing…' : editingProduct ? 'Save Changes & Publish' : 'Publish Product'}
                  </Button>
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </DashboardLayout>
  );
}
