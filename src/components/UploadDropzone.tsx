import { useRef, useState } from 'preact/hooks';
import { UploadCloud, ImagePlus, ShieldCheck } from 'lucide-preact';
import { MAX_BATCH_FILES } from '../types/image';

interface UploadDropzoneProps {
  currentCount: number;
  onFilesSelected: (files: File[]) => void;
  compact?: boolean;
}

export function UploadDropzone({
  currentCount,
  onFilesSelected,
  compact = false,
}: UploadDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const remainingSlots = Math.max(0, MAX_BATCH_FILES - currentCount);
  const isFull = remainingSlots === 0;

  const triggerFilePicker = () => {
    if (isFull) return;
    inputRef.current?.click();
  };

  const handleFileChange = (e: Event) => {
    const target = e.target as HTMLInputElement;
    if (target.files && target.files.length > 0) {
      onFilesSelected(Array.from(target.files));
      target.value = '';
    }
  };

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    if (!isFull) setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (isFull) return;
    if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
      onFilesSelected(Array.from(e.dataTransfer.files));
    }
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        onChange={handleFileChange}
        class="hidden"
        aria-hidden="true"
      />

      {compact ? (
        <button
          type="button"
          onClick={triggerFilePicker}
          disabled={isFull}
          class={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-dashed text-xs sm:text-sm font-semibold transition-all ${
            isFull
              ? 'border-slate-300 dark:border-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
              : 'border-brand-400/70 dark:border-brand-500/40 bg-brand-50/50 dark:bg-brand-950/20 text-brand-600 dark:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-950/40 active:scale-[0.99]'
          }`}
        >
          <ImagePlus class="w-4 h-4" />
          <span>
            {isFull
              ? `Batch Limit Reached (${MAX_BATCH_FILES}/${MAX_BATCH_FILES})`
              : `Add More Images (${remainingSlots} slots remaining)`}
          </span>
        </button>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={triggerFilePicker}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              triggerFilePicker();
            }
          }}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          class={`group relative rounded-2xl border-2 border-dashed p-7 sm:p-10 text-center cursor-pointer transition-all duration-200 ${
            isDragging
              ? 'border-brand-500 bg-brand-500/10 scale-[1.01]'
              : 'border-slate-300 dark:border-slate-700/90 bg-white dark:bg-surface-cardDark hover:border-brand-500/70 dark:hover:border-brand-500/60 shadow-sm'
          }`}
        >
          <div class="w-14 h-14 mx-auto rounded-2xl bg-brand-50 dark:bg-brand-950/70 border border-brand-200/70 dark:border-brand-800/60 flex items-center justify-center text-brand-600 dark:text-brand-400 group-hover:scale-105 transition-transform">
            <UploadCloud class="w-7 h-7" />
          </div>

          <h2 class="mt-4 text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            Select or Drop Images to Optimize
          </h2>
          <p class="mt-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Supports <span class="font-semibold text-slate-700 dark:text-slate-300">JPEG, PNG, and WebP</span> up to {MAX_BATCH_FILES} images at once.
          </p>

          <div class="mt-5">
            <span class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs sm:text-sm font-semibold shadow-md shadow-brand-600/25 transition-colors">
              <ImagePlus class="w-4 h-4" />
              Choose Photos from Device
            </span>
          </div>

          <div class="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-center gap-1.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
            <ShieldCheck class="w-3.5 h-3.5 shrink-0" />
            <span>Processed 100% locally in your browser &bull; Files never leave your phone</span>
          </div>
        </div>
      )}
    </div>
  );
}
