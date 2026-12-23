import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Image as ImageIcon, Upload } from 'lucide-react';
import { MEDIA } from '../../data/dummyData';
import { cn } from '../../utils/cn';

const SAMPLE_PHOTOS = [
  { id: 'pottery-vase', name: 'Blue Pottery Vase', url: MEDIA.productPottery },
  { id: 'cotton-dupatta', name: 'Cotton Dupatta', url: MEDIA.productDupatta },
  { id: 'clay-pot', name: 'Terracotta Pot', url: MEDIA.productClayPot },
  { id: 'bamboo-basket', name: 'Bamboo Basket', url: MEDIA.productBasket },
];

const MAX_MB = 12;
const ACCEPTED = 'image/jpeg,image/png,image/webp';

/**
 * Real product photo upload area supporting drag & drop, file browser,
 * size/type validation, and optional sample craft photos.
 */
export function ImageUploader({ onSelectFile, onSelectSampleUrl }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');

  const handleFile = (file) => {
    setError('');
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Please choose a JPG, PNG, or WEBP image file.');
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      setError(`Image exceeds ${MAX_MB} MB. Please pick a smaller photo.`);
      return;
    }
    onSelectFile?.(file);
  };

  return (
    <div className="space-y-6">
      <motion.div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        aria-label="Upload product photo"
        className={cn(
          'flex min-h-[340px] cursor-pointer flex-col items-center justify-center rounded-[28px] border-2 border-dashed px-6 py-12 text-center transition-all duration-300',
          dragging
            ? 'border-[#B8502C] bg-[#FCF3EE] shadow-[0_0_0_6px_rgba(184,80,44,0.08)]'
            : 'border-[#D9CBB6] bg-white hover:border-[#B8502C]/65 hover:bg-[#FCF9F5]'
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED}
          className="sr-only"
          onChange={(e) => {
            handleFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />

        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FCF4F0] text-[#B8502C] shadow-[0_10px_24px_-14px_rgba(184,80,44,0.45)]">
          <Upload className="h-7 w-7" strokeWidth={1.75} aria-hidden="true" />
        </span>

        <h3 className="mt-5 font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16] sm:text-[28px]">
          Upload your product photo
        </h3>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-[#52493F]">
          Drag &amp; drop a workshop photo here, or browse from your device to frame,
          adjust lighting, and export a polished catalog image.
        </p>

        <span className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#B8502C] px-6 text-sm font-semibold text-white transition hover:bg-[#963E1F]">
          <ImageIcon className="h-4 w-4" aria-hidden="true" />
          Choose Product Photo
        </span>

        <p className="mt-4 text-xs text-[#7A6F62]">
          JPG, PNG, WEBP · Up to {MAX_MB} MB
        </p>

        {error && (
          <p role="alert" className="mt-3 rounded-full bg-[#FCEAE4] px-4 py-1.5 text-xs font-semibold text-[#963E1F]">
            {error}
          </p>
        )}
      </motion.div>

      {/* Optional Demo Craft Photos */}
      <div className="space-y-3">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
          Or test with a sample artisan photo
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {SAMPLE_PHOTOS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => onSelectSampleUrl?.(sample)}
              className="group overflow-hidden rounded-2xl border border-[#E8E0D4] bg-white p-1.5 text-left transition hover:border-[#B8502C] cursor-pointer"
            >
              <div className="aspect-square overflow-hidden rounded-xl bg-[#F2ECE1]">
                <img
                  src={sample.url}
                  alt={sample.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <p className="mt-2 truncate px-1 text-[11.5px] font-semibold text-[#1E1A16]">
                {sample.name}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
