import { useRef } from 'react';
import { Camera, Trash2 } from 'lucide-react';
import { cn } from '../../utils/cn';

/**
 * Reusable circular avatar with optional local photo picker (persists small
 * data URLs in demo localStorage, keeping crisp initials as fallback).
 */
export function ProfileAvatar({
  initials = 'KS',
  avatarUrl,
  alt = 'Profile avatar',
  tone = 'artisan',
  size = 'lg',
  editable = false,
  onChangeAvatar,
}) {
  const inputRef = useRef(null);

  const handleFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    if (file.size > 1.5 * 1024 * 1024) {
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      onChangeAvatar?.(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const sizeClass =
    size === 'xl'
      ? 'h-24 w-24 text-2xl sm:h-28 sm:w-28 sm:text-3xl'
      : size === 'sm'
      ? 'h-10 w-10 text-xs'
      : 'h-20 w-20 text-2xl';

  return (
    <div className="relative inline-flex shrink-0 items-center gap-3">
      <div
        className={cn(
          'flex shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white font-display font-medium text-[#FAF7F2] shadow-[0_14px_30px_-14px_rgba(30,26,22,0.35)]',
          tone === 'buyer' ? 'bg-[#1F3B34]' : 'bg-[#B8502C]',
          sizeClass
        )}
      >
        {avatarUrl ? (
          <img src={avatarUrl} alt={alt} className="h-full w-full object-cover" />
        ) : (
          <span>{initials}</span>
        )}
      </div>

      {editable && (
        <div className="flex flex-col gap-1.5">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(e) => {
              handleFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#DFD5C5] bg-white px-3 text-xs font-semibold text-[#1E1A16] transition hover:border-[#B8502C] cursor-pointer"
          >
            <Camera className="h-3.5 w-3.5 text-[#B8502C]" aria-hidden="true" />
            <span>Change Photo</span>
          </button>
          {avatarUrl && (
            <button
              type="button"
              onClick={() => onChangeAvatar?.(null)}
              className="inline-flex items-center gap-1 px-1 text-[11px] font-medium text-[#963E1F] hover:underline cursor-pointer"
            >
              <Trash2 className="h-3 w-3" aria-hidden="true" />
              <span>Remove</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
