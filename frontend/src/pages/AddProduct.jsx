import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ChevronRight, Sparkles } from 'lucide-react';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { StepIndicator } from '../components/product/StepIndicator';
import { ProductForm } from '../components/product/ProductForm';
import { VoiceProductInput } from '../components/voice-catalog/VoiceProductInput';
import { ImageUploader } from '../components/product/ImageUploader';
import { AIHelperCard } from '../components/product/AIHelperCard';
import { PricingCard } from '../components/product/PricingCard';
import { MarketplaceSelector } from '../components/product/MarketplaceSelector';
import { AICatalogPreview } from '../components/product/AICatalogPreview';
import { ActionBar } from '../components/product/ActionBar';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { ADD_PRODUCT_STEPS, MARKETPLACE_CHANNELS } from '../data/dummyData';
import { FadeUp } from '../components/common/MotionPrimitives';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatINR } from '../utils/formatters';
import { consumeStudioFinalImage } from '../utils/studioHandoff';
import { useLanguage } from '../hooks/useLanguage';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { uploadProductImage } from '../services/supabaseData';

const INITIAL_FORM = {
  name: '',
  category: '',
  categoryDbId: '',
  subcategory: '',
  subcategoryDbId: '',
  craftType: 'Handwoven',
  color: '',
  description: '',
  material: '',
  price: '',
  unitLabel: 'piece',
  moq: '1',
  stock: '10',
  origin: '',
  region: 'West India',
  productionTime: '5–7 days',
  customizationAvailable: false,
  customizationNotes: '',
  careInstructions: '',
  length: '',
  width: '',
  height: '',
  weight: '',
  weightUnit: 'g',
};

const INITIAL_PRICING = {
  materialCost: '',
  makingCost: '',
  otherCost: '',
};

const STEP_SECTION_IDS = {
  1: 'section-details',
  2: 'section-images',
  3: 'section-pricing',
  4: 'section-marketplaces',
};

function parseDimensions(dimStr) {
  if (!dimStr) return { length: '', width: '', height: '' };
  const nums = String(dimStr).match(/[\d.]+/g) || [];
  return {
    length: nums[0] || '',
    width: nums[1] || '',
    height: nums[2] || '',
  };
}

function parseWeight(weightStr) {
  if (!weightStr) return { weight: '', weightUnit: 'g' };
  const numMatch = String(weightStr).match(/[\d.]+/);
  const unit = /kg/i.test(String(weightStr)) ? 'kg' : 'g';
  return { weight: numMatch ? numMatch[0] : '', weightUnit: unit };
}

export function AddProduct() {
  const [searchParams] = useSearchParams();
  const editKey = searchParams.get('edit') || '';
  useDocumentTitle(editKey ? 'Edit Product' : 'Add New Product');
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { categories, createProduct, updateProduct, getProductByKey } = useCatalog();

  const [editingProduct, setEditingProduct] = useState(null);
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState('');
  const [publishedProduct, setPublishedProduct] = useState(null);

  const [currentStep, setCurrentStep] = useState(1);
  const [form, setForm] = useState(INITIAL_FORM);
  const [pricing, setPricing] = useState(INITIAL_PRICING);
  const [images, setImages] = useState([]);
  const [coverId, setCoverId] = useState(null);
  const [selectedMarketplaces, setSelectedMarketplaces] = useState(['online', 'direct']);
  const [errors, setErrors] = useState({});

  const [isGeneratingDesc, setIsGeneratingDesc] = useState(false);
  const [isSuggestingPrice, setIsSuggestingPrice] = useState(false);
  const [priceSuggestion, setPriceSuggestion] = useState(null);
  const [isGeneratingCatalog, setIsGeneratingCatalog] = useState(false);
  const [catalogGenerated, setCatalogGenerated] = useState(false);

  const [draftSaved, setDraftSaved] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [studioNotice, setStudioNotice] = useState('');

  // Prefill edit mode if ?edit=<slug-or-id> is present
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
    setForm({
      name: found.name || '',
      category: found.category || '',
      categoryDbId: found.categoryDbId || '',
      subcategory: found.subcategory || '',
      subcategoryDbId: found.subcategoryDbId || '',
      craftType: found.craftTechnique || found.craftType || 'Handwoven',
      color: found.color || '',
      description: found.description || '',
      material: found.material || '',
      price: String(found.price ?? ''),
      unitLabel: found.unitLabel || 'piece',
      moq: String(found.moq ?? 1),
      stock: String(found.stock ?? 0),
      origin: found.location || '',
      region: found.region || 'West India',
      productionTime: found.productionTime || '5–7 days',
      customizationAvailable: Boolean(found.customizationAvailable),
      customizationNotes: found.customizationNotes || '',
      careInstructions: found.careInstructions || '',
      length: dims.length,
      width: dims.width,
      height: dims.height,
      weight: wt.weight,
      weightUnit: wt.weightUnit,
    });
    if (Array.isArray(found.sellingChannels) && found.sellingChannels.length) {
      setSelectedMarketplaces(found.sellingChannels);
    }
    if (Array.isArray(found.imageRecords) && found.imageRecords.length) {
      const existingImgs = found.imageRecords.map((image, idx) => ({
        id: `existing-${image.id || idx}`,
        dbImageId: image.id || null,
        name: image.alt_text || `photo-${idx + 1}.jpg`,
        url: image.url || image.image_url || image.storage_path || '',
        existingImageUrl: image.image_url || '',
        storagePath: image.storage_path || null,
        isStudioProcessed: Boolean(image.is_studio_processed),
        isObjectUrl: false,
        existing: true,
      }));
      setImages(existingImgs);
      setCoverId(existingImgs[0].id);
    } else if (Array.isArray(found.images) && found.images.length) {
      const existingImgs = found.images.map((url, idx) => ({
        id: `existing-${idx}`,
        name: `photo-${idx + 1}.jpg`,
        url,
        existingImageUrl: url,
        isObjectUrl: false,
        existing: true,
      }));
      setImages(existingImgs);
      setCoverId(existingImgs[0].id);
    }
  }, [editKey, getProductByKey]);

  // Receive final studio PNG when returning from AI Image Studio ("Use This Photo")
  useEffect(() => {
    const studioResult = consumeStudioFinalImage();
    if (!studioResult?.url) return;
    setImages((prev) => [
      {
        id: studioResult.id || `studio-${Date.now()}`,
        name: studioResult.name || 'studio-product.png',
        url: studioResult.url,
        isObjectUrl: false,
        isStudioProcessed: true,
      },
      ...prev.filter((img) => img.id !== studioResult.id),
    ]);
    setCoverId(studioResult.id);
    setErrors((prev) => {
      const next = { ...prev };
      delete next.images;
      return next;
    });
    setStudioNotice(
      `Studio-processed photo applied as primary image (${studioResult.presetName || 'Studio'} · ${studioResult.formatLabel || '1:1'}).`
    );
  }, []);

  const objectUrlsRef = useRef([]);
  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const coverImage = images.find((img) => img.id === coverId) || images[0] || null;

  const handleFieldChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setDraftSaved(false);
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handlePricingChange = (field, value) => {
    setPricing((prev) => ({ ...prev, [field]: value }));
    setPriceSuggestion(null);
    setDraftSaved(false);
  };

  const handleAddFiles = (files) => {
    const mapped = files.map((file, idx) => {
      const url = URL.createObjectURL(file);
      objectUrlsRef.current.push(url);
      return {
        id: `upload-${Date.now()}-${idx}`,
        name: file.name,
        url,
        file,
        isObjectUrl: true,
      };
    });

    setImages((prev) => {
      const next = [...prev, ...mapped];
      if (!coverId && next.length > 0) setCoverId(next[0].id);
      return next;
    });
    setDraftSaved(false);
    if (errors.images) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.images;
        return next;
      });
    }
  };

  const handleAddSamples = (samples) => {
    setImages(samples);
    setCoverId(samples[0]?.id || null);
    setDraftSaved(false);
    if (errors.images) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.images;
        return next;
      });
    }
  };

  const handleRemoveImage = (id) => {
    setImages((prev) => {
      const target = prev.find((img) => img.id === id);
      if (target?.isObjectUrl) URL.revokeObjectURL(target.url);
      const next = prev.filter((img) => img.id !== id);
      if (coverId === id) setCoverId(next[0]?.id || null);
      return next;
    });
    setDraftSaved(false);
  };

  const handleToggleMarketplace = (id) => {
    setSelectedMarketplaces((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setDraftSaved(false);
  };

  // Builds a factual draft purely from fields the artisan has already filled — never invents facts.
  const handleGenerateDescription = () => {
    setIsGeneratingDesc(true);
    setTimeout(() => {
      const parts = [];
      if (form.name.trim()) parts.push(`${form.name.trim()}.`);
      if (form.craftType.trim()) parts.push(`Technique: ${form.craftType.trim()}.`);
      if (form.material.trim()) parts.push(`Material: ${form.material.trim()}.`);
      if (form.color.trim()) parts.push(`Color: ${form.color.trim()}.`);
      if (form.origin.trim()) parts.push(`Origin: ${form.origin.trim()}.`);
      if (form.productionTime.trim()) parts.push(`Production time: ${form.productionTime.trim()}.`);
      if (form.careInstructions.trim()) parts.push(`Care: ${form.careInstructions.trim()}.`);

      setForm((prev) => ({
        ...prev,
        description:
          parts.length > 0
            ? parts.join(' ')
            : prev.description,
      }));
      if (parts.length > 0) {
        setErrors((prev) => {
          const next = { ...prev };
          delete next.description;
          return next;
        });
      } else {
        setErrors((prev) => ({
          ...prev,
          description: 'Enter product name, material, or origin first to draft a description from your facts.',
        }));
      }
      setIsGeneratingDesc(false);
    }, 300);
  };

  const handleRequestPriceSuggestion = () => {
    const baseCost =
      (Number(pricing.materialCost) || 0) +
      (Number(pricing.makingCost) || 0) +
      (Number(pricing.otherCost) || 0);
    if (baseCost <= 0) {
      setPublishError('Enter material or labour cost first, or use the Pricing Assistant.');
      return;
    }
    setPublishError('');
    setIsSuggestingPrice(true);
    setTimeout(() => {
      const min = Math.round((baseCost * 1.25) / 50) * 50;
      const max = Math.round((baseCost * 1.48) / 50) * 50;
      setPriceSuggestion({ min, max });
      if (!form.price) handleFieldChange('price', String(min));
      setIsSuggestingPrice(false);
    }, 350);
  };

  const handleGenerateCatalog = () => {
    setIsGeneratingCatalog(true);
    setTimeout(() => {
      setCatalogGenerated(true);
      setIsGeneratingCatalog(false);
    }, 250);
  };

  const scrollToSection = (sectionId) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleStepSelect = (stepId) => {
    setCurrentStep(stepId);
    scrollToSection(STEP_SECTION_IDS[stepId]);
  };

  const validateForPublish = ({ isDraft = false } = {}) => {
    const nextErrors = {};
    if (!form.name.trim()) {
      nextErrors.name = 'Please enter a short, clear name for your product.';
    }
    if (!form.category) {
      nextErrors.category = 'Please choose a category that best fits your craft.';
    }
    if (!isDraft) {
      if (!form.material.trim()) {
        nextErrors.material = 'Specify the primary material before publishing.';
      }
      if (!form.description.trim() || form.description.trim().length < 15) {
        nextErrors.description = 'Add a clear product description (at least 15 characters) before publishing.';
      }
      const numericPrice = Number(form.price);
      if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
        nextErrors.price = 'Enter a valid selling price greater than ₹0.';
      }
      const numericMoq = Number(form.moq);
      if (!Number.isInteger(numericMoq) || numericMoq < 1) {
        nextErrors.moq = 'MOQ must be at least 1.';
      }
      const numericStock = Number(form.stock);
      if (!Number.isInteger(numericStock) || numericStock < 0) {
        nextErrors.stock = 'Stock cannot be negative.';
      }
    }
    setErrors(nextErrors);
    return nextErrors;
  };

  const persistProduct = async (status = 'published') => {
    setPublishError('');
    const isDraft = status === 'draft';
    const validationErrors = validateForPublish({ isDraft });
    if (Object.keys(validationErrors).length > 0) {
      setCurrentStep(1);
      scrollToSection('section-details');
      return;
    }

    if (!isAuthenticated || !user?.artisanDbId) {
      setPublishError('Sign in with an artisan account to save products to KalaSangam.');
      return;
    }

    const catMatch =
      categories.find(
        (c) =>
          c.dbId === form.categoryDbId ||
          c.name.toLowerCase() === String(form.category).toLowerCase() ||
          c.shortName.toLowerCase() === String(form.category).toLowerCase() ||
          c.slug === form.category
      ) || categories[0];

    if (!catMatch?.dbId) {
      setPublishError('Categories are still loading. Please try again in a moment.');
      return;
    }

    const baseCost =
      (Number(pricing.materialCost) || 0) +
      (Number(pricing.makingCost) || 0) +
      (Number(pricing.otherCost) || 0);
    const listingPrice = Number(form.price) > 0
      ? Number(form.price)
      : priceSuggestion?.min || (baseCost > 0 ? Math.round(baseCost * 1.35) : 0);

    const dimensions = [form.length, form.width, form.height].filter(Boolean).join(' × ');
    const weight = form.weight ? `${form.weight}${form.weightUnit || 'g'}` : null;

    setPublishing(true);
    try {
      const cover = images.find((img) => img.id === coverId);
      const orderedImages = cover
        ? [cover, ...images.filter((img) => img.id !== coverId)]
        : images;
      const uploadedImages = [];
      for (const img of orderedImages) {
        if (img.file) {
          const { publicUrl, storagePath } = await uploadProductImage(
            user.id,
            form.name || 'product',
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
            form.name || 'studio-product',
            blob,
            img.name || 'studio-product.png'
          );
          uploadedImages.push({
            url: publicUrl,
            storagePath,
            isStudioProcessed: true,
          });
        } else if (img.existing && (img.existingImageUrl || img.storagePath)) {
          uploadedImages.push({
            id: img.dbImageId,
            url: img.existingImageUrl || img.storagePath,
            storagePath: img.storagePath,
            altText: img.name,
            isStudioProcessed: Boolean(img.isStudioProcessed),
          });
        } else if (img.url) {
          uploadedImages.push({
            url: img.url,
            storagePath: img.storagePath || null,
            isStudioProcessed: Boolean(img.isStudioProcessed),
          });
        }
      }

      if (editingProduct?.dbId) {
        await updateProduct(editingProduct.dbId, {
          category_id: catMatch.dbId,
          subcategory_id: form.subcategoryDbId || null,
          name: form.name.trim(),
          description: form.description.trim(),
          material: form.material.trim(),
          craft_technique: form.craftType || 'Handmade',
          color: form.color.trim() || null,
          dimensions: dimensions ? `${dimensions} cm` : null,
          weight,
          origin: form.origin.trim() || user.location || null,
          region: form.region || 'West India',
          price: listingPrice,
          currency: 'INR',
          unit_label: form.unitLabel || 'piece',
          moq: Math.max(1, Number(form.moq) || 1),
          stock: Math.max(0, Number(form.stock) || 0),
          production_time: form.productionTime.trim() || '5–7 days',
          customization_available: Boolean(form.customizationAvailable),
          customization_notes: form.customizationNotes.trim() || null,
          care_instructions: form.careInstructions.trim() || null,
          selling_channels: selectedMarketplaces,
          status,
        }, uploadedImages);
        setReviewOpen(false);
        navigate('/my-products');
        return;
      }

      const created = await createProduct({
        sellerUserId: user.id,
        artisanDbId: user.artisanDbId,
        categoryDbId: catMatch.dbId,
        subcategoryDbId: form.subcategoryDbId || null,
        name: form.name.trim(),
        description: form.description.trim(),
        material: form.material.trim(),
        craftTechnique: form.craftType || 'Handmade',
        color: form.color.trim() || null,
        dimensions: dimensions ? `${dimensions} cm` : null,
        weight,
        origin: form.origin.trim() || user.location || null,
        city: user.contact?.city || null,
        state: user.contact?.state || null,
        region: form.region || 'West India',
        price: listingPrice,
        unitLabel: form.unitLabel || 'piece',
        moq: Math.max(1, Number(form.moq) || 1),
        stock: Math.max(0, Number(form.stock) || 0),
        productionTime: form.productionTime.trim() || '5–7 days',
        careInstructions: form.careInstructions.trim() || null,
        sellingChannels: selectedMarketplaces,
        imageUrls: uploadedImages,
        status,
      });

      setPublishedProduct(created);
      if (isDraft) {
        setDraftSaved(true);
        setTimeout(() => setDraftSaved(false), 4000);
      } else {
        setReviewOpen(false);
        navigate('/my-products');
      }
    } catch (err) {
      setPublishError(err?.message || 'Could not save product. Please try again.');
    } finally {
      setPublishing(false);
    }
  };

  const handleSaveDraft = () => persistProduct('draft');

  const handleContinue = () => {
    const validationErrors = validateForPublish({ isDraft: false });
    if (Object.keys(validationErrors).length > 0) {
      setCurrentStep(1);
      scrollToSection('section-details');
      return;
    }

    if (currentStep < ADD_PRODUCT_STEPS.length) {
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);
      scrollToSection(STEP_SECTION_IDS[nextStep]);
    } else {
      setReviewOpen(true);
    }
  };

  const activeChannelLabels = MARKETPLACE_CHANNELS.filter((c) =>
    selectedMarketplaces.includes(c.id)
  ).map((c) => c.title);

  return (
    <DashboardLayout
      title={editingProduct ? 'Edit Product' : t('cataloger.addProductTitle')}
      subtitle={editingProduct ? `Updating ${editingProduct.name}` : t('cataloger.addProductSub')}
    >
      <div className="space-y-6 lg:space-y-7">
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

        <FadeUp delay={0.04}>
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B8502C]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {editingProduct ? 'Update Listing' : t('cataloger.addProductEyebrow')}
            </p>
            <h2 className="mt-1 font-display text-3xl font-medium tracking-[-0.025em] text-[#1E1A16] sm:text-[36px]">
              {editingProduct ? `Edit: ${editingProduct.name}` : t('cataloger.addProductTitle')}
            </h2>
            <p className="mt-1.5 max-w-2xl text-[15px] leading-relaxed text-[#52493F]">
              {editingProduct
                ? 'Update pricing, stock, specifications, or publication status directly in KalaBackend.'
                : t('cataloger.addProductSub')}
            </p>
          </div>
        </FadeUp>

        <FadeUp delay={0.08}>
          <StepIndicator
            steps={ADD_PRODUCT_STEPS}
            currentStep={currentStep}
            onStepSelect={handleStepSelect}
          />
        </FadeUp>

        {publishError && !reviewOpen && (
          <p role="alert" className="rounded-2xl border border-[#F0C7BC] bg-[#FCF1EE] px-4 py-3 text-xs font-medium text-[#963E1F]">
            {publishError}
          </p>
        )}

        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-7">
          <div className="min-w-0 space-y-6 lg:col-span-7 xl:col-span-8">
            <FadeUp delay={0.08}>
              <VoiceProductInput
                initialLanguage="gu"
                onApplyToProduct={(generated) => {
                  setForm((prev) => ({
                    ...prev,
                    name: generated.title || prev.name,
                    category: generated.category || prev.category,
                    craftType: generated.technique || prev.craftType,
                    material: generated.materials || prev.material,
                    description: generated.description || prev.description,
                  }));
                  setErrors({});
                  setCatalogGenerated(true);
                  setDraftSaved(false);
                }}
              />
            </FadeUp>

            <FadeUp delay={0.1}>
              <ProductForm
                form={form}
                errors={errors}
                categories={categories}
                onChange={handleFieldChange}
                onGenerateDescription={handleGenerateDescription}
                isGeneratingDesc={isGeneratingDesc}
              />
            </FadeUp>

            <FadeUp delay={0.06}>
              {studioNotice && (
                <div
                  role="status"
                  className="mb-3 flex items-center gap-2 rounded-2xl border border-[#C5D8D0] bg-[#E2ECE8]/80 px-4 py-3 text-xs font-semibold text-[#1F3B34]"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{studioNotice}</span>
                </div>
              )}
              <ImageUploader
                images={images}
                coverId={coverId}
                onAddFiles={handleAddFiles}
                onAddSamples={handleAddSamples}
                onRemove={handleRemoveImage}
                onSetCover={setCoverId}
                error={errors.images}
              />
            </FadeUp>

            <FadeUp delay={0.06}>
              <AIHelperCard coverImage={coverImage} />
            </FadeUp>

            <FadeUp delay={0.06}>
              <PricingCard
                pricing={pricing}
                onChange={handlePricingChange}
                onRequestSuggestion={handleRequestPriceSuggestion}
                isSuggesting={isSuggestingPrice}
                suggestion={priceSuggestion}
              />
            </FadeUp>

            <FadeUp delay={0.06}>
              <MarketplaceSelector
                selected={selectedMarketplaces}
                onToggle={handleToggleMarketplace}
              />
            </FadeUp>
          </div>

          <div className="min-w-0 lg:col-span-5 xl:col-span-4">
            <FadeUp delay={0.12}>
              <AICatalogPreview
                form={form}
                coverImage={coverImage}
                generated={catalogGenerated}
                isGenerating={isGeneratingCatalog}
                onGenerate={handleGenerateCatalog}
                selectedMarketplacesCount={selectedMarketplaces.length}
              />
            </FadeUp>
          </div>
        </div>

        <ActionBar
          onSaveDraft={handleSaveDraft}
          onContinue={handleContinue}
          draftSaved={draftSaved}
          currentStep={currentStep}
          totalSteps={ADD_PRODUCT_STEPS.length}
          helperText={
            Object.keys(errors).length > 0
              ? 'Please complete the highlighted required fields above.'
              : publishing
                ? 'Saving to KalaBackend…'
                : `Step ${currentStep} of ${ADD_PRODUCT_STEPS.length} · Saved to KalaBackend`
          }
        />
      </div>

      <Modal
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        title={editingProduct ? 'Save Changes & Publish' : t('cataloger.listingReadyTitle')}
        description="Review your product summary before publishing live to the marketplace."
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-2xl border border-[#C5D8D0] bg-[#E2ECE8]/75 p-4 text-sm text-[#1F3B34]">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">{form.name || 'Untitled Craft'}</p>
              <p className="mt-0.5 text-xs">
                {form.category || 'Uncategorized'}
                {form.subcategory ? ` › ${form.subcategory}` : ''}
                {form.craftType ? ` · ${form.craftType}` : ''} · {images.length}{' '}
                photo{images.length === 1 ? '' : 's'}
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-3 rounded-2xl border border-[#E8E0D4] bg-white p-4 text-xs">
            <div>
              <dt className="text-[#7A6F62]">Direct Selling Price</dt>
              <dd className="mt-1 font-semibold text-[#1E1A16]">
                {Number(form.price) > 0
                  ? `${formatINR(Number(form.price))} / ${form.unitLabel || 'piece'}`
                  : '—'}
              </dd>
            </div>
            <div>
              <dt className="text-[#7A6F62]">MOQ / Stock</dt>
              <dd className="mt-1 font-semibold text-[#1E1A16]">
                {form.moq || 1} min · {form.stock ?? 0} in stock
              </dd>
            </div>
            <div>
              <dt className="text-[#7A6F62]">{t('cataloger.salesChannelsLabel')}</dt>
              <dd className="mt-1 font-semibold text-[#1E1A16]">
                {activeChannelLabels.length}
              </dd>
            </div>
            <div>
              <dt className="text-[#7A6F62]">Region</dt>
              <dd className="mt-1 font-semibold text-[#1E1A16]">{form.region || '—'}</dd>
            </div>
          </dl>

          {publishError && (
            <p role="alert" className="rounded-xl border border-[#F0C7BC] bg-[#FCF1EE] px-3.5 py-2.5 text-xs font-medium text-[#963E1F]">
              {publishError}
            </p>
          )}
          {publishedProduct && (
            <p role="status" className="rounded-xl bg-[#E2ECE8] px-3.5 py-2.5 text-xs font-medium text-[#1F3B34]">
              Saved to KalaBackend!
            </p>
          )}

          <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
            <Button
              type="button"
              variant="primary"
              size="md"
              className="w-full"
              disabled={publishing}
              onClick={() => persistProduct('published')}
            >
              {publishing
                ? 'Publishing…'
                : editingProduct
                  ? 'Save & Publish'
                  : 'Publish to Marketplace'}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="md"
              className="w-full"
              disabled={publishing}
              onClick={() => persistProduct('draft')}
            >
              Save as Draft
            </Button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
