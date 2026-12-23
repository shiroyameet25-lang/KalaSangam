import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Camera, Sparkles, UploadCloud } from 'lucide-react';
import { TiltSurface } from '../ui/TiltSurface';
import { STUDIO_SAMPLE_IMAGES, MEDIA } from '../../data/dummyData';
import { cn } from '../../utils/cn';

/**
 * Large calm upload canvas with subtle 3D craft photography visual,
 * drag-and-drop feedback, placeholder Take Photo button, and quick sample picker.
 */
export function ImageUploadArea({ onSelectFile, onSelectSample, onTakePhoto }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleFileList = (files) => {
    const file = files?.[0];
    if (file && file.type.startsWith('image/')) {
      onSelectFile(file);
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    handleFileList(event.dataTransfer.files);
  };

  return (
    <div className="space-y-5">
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
          'group relative flex min-h-[400px] flex-col items-center justify-center overflow-hidden rounded-[26px] border-2 border-dashed px-6 py-10 text-center transition-all duration-300 cursor-pointer sm:min-h-[450px] sm:px-10',
          dragging
            ? 'border-[#B8502C] bg-[#F7E6DE]/50 shadow-[0_0_0_6px_rgba(184,80,44,0.08)]'
            : 'border-[#D7CCB9] bg-gradient-to-b from-[#FFFFFF] via-[#FCF9F4] to-[#F6EFE4] hover:border-[#B8502C]/65'
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(event) => {
            handleFileList(event.target.files);
            event.target.value = '';
          }}
        />

        {/* Soft studio halo rings */}
        <motion.div
          aria-hidden="true"
          animate={dragging ? { scale: 1.08, opacity: 0.9 } : { scale: 1, opacity: 0.65 }}
          transition={{ duration: 0.45 }}
          className="pointer-events-none absolute left-1/2 top-1/2 h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#B88B4A]/20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[260px] w-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F4EBD9]/50 blur-3xl"
        />

        {/* Subtle 3D Floating Studio Object (Craft + Photography + AI) */}
        <div className="relative mb-6">
          <TiltSurface maxTilt={6} sheen={false} className="w-[144px]">
            <div className="relative p-1.5">
              <div
                aria-hidden="true"
                className="arch-frame absolute inset-0 translate-x-1.5 translate-y-2 border border-[#B88B4A]/35 bg-[#EFE5D6]/80"
                style={{ transform: 'translateZ(-14px)' }}
              />
              <div
                className="arch-frame relative aspect-[4/4.3] overflow-hidden border-2 border-white bg-[#F2ECE1] shadow-[0_22px_44px_-16px_rgba(30,26,22,0.28)]"
                style={{ transform: 'translateZ(10px)' }}
              >
                <img
                  src={MEDIA.productPottery}
                  alt="Sample handcrafted Jaipur pottery vase lit in the KalaSangam studio"
                  className="h-full w-full object-cover"
                />
              </div>
              {/* Subtle floating studio light indicator */}
              <span
                aria-hidden="true"
                className="absolute -right-3 top-5 flex h-9 w-9 items-center justify-center rounded-2xl border border-[#EBCAB9] bg-white text-[#B8502C] shadow-[0_10px_24px_-8px_rgba(184,80,44,0.35)]"
                style={{ transform: 'translateZ(26px)' }}
              >
                <Sparkles className="h-4 w-4" />
              </span>
              <span
                aria-hidden="true"
                className="absolute -bottom-1 -left-3 flex h-9 w-9 items-center justify-center rounded-2xl border border-[#C5D8D0] bg-white text-[#1F3B34] shadow-[0_10px_24px_-8px_rgba(31,59,52,0.3)]"
                style={{ transform: 'translateZ(22px)' }}
              >
                <UploadCloud className="h-4 w-4" />
              </span>
            </div>
          </TiltSurface>
        </div>

        <h3 className="relative font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16] sm:text-[26px]">
          Upload your product image
        </h3>
        <p className="relative mt-2 max-w-sm text-sm leading-relaxed text-[#52493F]">
          Drag &amp; drop or browse from your device to begin enhancing with studio light.
        </p>

        {/* Actions */}
        <div
          className="relative mt-6 flex flex-col gap-2.5 sm:flex-row"
          onClick={(event) => event.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#B8502C] px-6 text-sm font-semibold text-white shadow-[0_8px_20px_-6px_rgba(184,80,44,0.5)] transition hover:bg-[#963E1F] cursor-pointer"
          >
            <UploadCloud className="h-4 w-4" aria-hidden="true" />
            <span>Browse Image</span>
          </button>
          <button
            type="button"
            onClick={onTakePhoto}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-[#D7CCB9] bg-white px-5 text-sm font-semibold text-[#1E1A16] transition hover:border-[#1E1A16]/40 hover:bg-[#FAF7F2] cursor-pointer"
          >
            <Camera className="h-4 w-4 text-[#52493F]" aria-hidden="true" />
            <span>Take Photo</span>
          </button>
        </div>

        <p className="relative mt-4 text-xs text-[#7A6F62]">
          JPG, PNG, WEBP · Recommended under 10 MB for fast preview
        </p>
      </div>

      {/* Quick Sample Gallery for Instant Testing */}
      <div className="rounded-[22px] border border-[#E8E0D4] bg-white p-4">
        <div className="mb-3 flex items-center justify-between gap-2 px-1">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
            Or try a sample craft photo
          </p>
          <span className="text-[11px] text-[#7A6F62]">One-click demo</span>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {STUDIO_SAMPLE_IMAGES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => onSelectSample(sample)}
              className="group overflow-hidden rounded-2xl border border-[#E8E0D4] bg-[#FAF7F2] p-1.5 text-left transition hover:border-[#B8502C] hover:shadow-sm cursor-pointer"
            >
              <div className="aspect-square overflow-hidden rounded-xl bg-[#F2ECE1]">
                <img
                  src={sample.url}
                  alt={sample.label}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <p className="mt-1.5 truncate px-1 text-[11px] font-semibold text-[#1E1A16]">
                {sample.label}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
