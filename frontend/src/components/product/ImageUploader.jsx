import { useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Camera, ImagePlus, UploadCloud } from 'lucide-react';
import { FormSection } from './FormSection';
import { ImagePreviewCard } from './ImagePreviewCard';
import { SAMPLE_UPLOAD_PRESETS } from '../../data/dummyData';
import { cn } from '../../utils/cn';

const MAX_IMAGES = 6;

export function ImageUploader({
  images,
  coverId,
  onAddFiles,
  onAddSamples,
  onRemove,
  onSetCover,
  error,
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (fileList) => {
    if (!fileList || fileList.length === 0) return;
    const validFiles = Array.from(fileList).filter((file) =>
      file.type.startsWith('image/')
    );
    if (validFiles.length > 0) {
      onAddFiles(validFiles.slice(0, MAX_IMAGES - images.length));
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    handleFiles(event.dataTransfer.files);
  };

  return (
    <FormSection
      id="section-images"
      eyebrow="Step 2 · Visuals"
      title="Product Photos"
      description="Upload clear photos of your product. AI Image Studio can improve them later."
      action={
        <span className="rounded-full bg-[#F2ECE1] px-3 py-1 text-xs font-semibold text-[#52493F]">
          {images.length} / {MAX_IMAGES} added
        </span>
      }
    >
      {/* Drag & Drop Zone */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={cn(
          'group relative flex flex-col items-center justify-center rounded-[22px] border-2 border-dashed px-6 py-10 text-center transition-all duration-300 cursor-pointer sm:py-12',
          dragging
            ? 'border-[#B8502C] bg-[#F7E6DE]/55 scale-[1.01]'
            : error
            ? 'border-[#B8502C]/70 bg-[#FFF8F5]'
            : 'border-[#D7CCB9] bg-[#FAF7F2]/80 hover:border-[#B8502C]/60 hover:bg-[#FAF4EC]'
        )}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(event) => {
            handleFiles(event.target.files);
            event.target.value = '';
          }}
        />

        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E8E0D4] bg-white text-[#B8502C] shadow-sm transition-transform duration-300 group-hover:-translate-y-0.5">
            <Camera className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
          </span>
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E8E0D4] bg-white text-[#1F3B34] shadow-sm transition-transform duration-300 group-hover:-translate-y-0.5">
            <UploadCloud className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
          </span>
        </div>

        <p className="font-display text-xl font-medium text-[#1E1A16]">
          Drag &amp; drop your images here
        </p>
        <p className="mt-1.5 text-sm text-[#52493F]">
          or <span className="font-semibold text-[#B8502C] underline decoration-[#B8502C]/40 underline-offset-4">browse from your device</span>
        </p>
        <p className="mt-3 text-xs text-[#7A6F62]">
          Supported formats: JPG, PNG, WEBP · Up to {MAX_IMAGES} photos (frontend preview only)
        </p>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-xs font-medium text-[#B8502C]">
          {error}
        </p>
      )}

      {/* Helpful quick-fill demo button */}
      {images.length === 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EFE6D8] bg-[#FAF7F2] px-4 py-3">
          <p className="text-xs text-[#52493F]">
            Testing without a photo handy? Try sample craft photos.
          </p>
          <button
            type="button"
            onClick={() => onAddSamples(SAMPLE_UPLOAD_PRESETS)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D7CCB9] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1E1A16] transition hover:border-[#B8502C] hover:text-[#B8502C] cursor-pointer"
          >
            <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
            Add Sample Photos
          </button>
        </div>
      )}

      {/* Preview Grid */}
      {images.length > 0 && (
        <div className="mt-6">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7A6F62]">
              Uploaded Previews
            </p>
            <p className="text-xs text-[#7A6F62]">Click “Set Cover” to choose the main photo</p>
          </div>
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3">
            <AnimatePresence>
              {images.map((img) => (
                <ImagePreviewCard
                  key={img.id}
                  image={img}
                  isCover={coverId === img.id}
                  onSetCover={onSetCover}
                  onRemove={onRemove}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}
    </FormSection>
  );
}
