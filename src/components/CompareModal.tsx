import { useState } from 'preact/hooks';
import { X, Download, ArrowRight } from 'lucide-preact';
import type { ImageJob } from '../types/image';
import { formatBytes, calculateReductionPercent } from '../utils/formatters';

interface CompareModalProps {
  job: ImageJob | null;
  onClose: () => void;
  onDownload: (job: ImageJob) => void;
}

export function CompareModal({ job, onClose, onDownload }: CompareModalProps) {
  const [sliderPos, setSliderPos] = useState(50);

  if (!job || !job.compressedUrl || job.compressedSize === undefined) {
    return null;
  }

  const reduction = calculateReductionPercent(job.originalSize, job.compressedSize);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Before and after image comparison"
      class="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
    >
      <div class="w-full max-w-2xl rounded-2xl bg-white dark:bg-surface-cardDark border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
        <div class="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
          <div class="min-w-0">
            <h3 class="text-sm font-bold truncate text-slate-900 dark:text-white">
              {job.name}
            </h3>
            <div class="flex items-center gap-1.5 text-xs font-mono text-slate-500 dark:text-slate-400">
              <span>{formatBytes(job.originalSize)}</span>
              <ArrowRight class="w-3 h-3" />
              <span class="font-bold text-emerald-600 dark:text-emerald-400">
                {formatBytes(job.compressedSize)}
              </span>
              {reduction > 0 && (
                <span class="text-emerald-600 dark:text-emerald-400 font-bold">
                  (-{reduction}%)
                </span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison"
            class="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="relative flex-1 min-h-[260px] sm:min-h-[360px] bg-slate-900 flex items-center justify-center overflow-hidden select-none">
          <img
            src={job.compressedUrl}
            alt="Optimized preview"
            class="max-h-[60vh] w-auto object-contain block"
          />

          <div
            class="absolute inset-0 flex items-center justify-center overflow-hidden pointer-events-none"
            style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
          >
            <img
              src={job.previewUrl}
              alt="Original preview"
              class="max-h-[60vh] w-auto object-contain block"
            />
          </div>

          <div
            class="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.8)] pointer-events-none"
            style={{ left: `${sliderPos}%` }}
          />

          <span class="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-slate-950/75 text-white text-[11px] font-bold backdrop-blur-sm">
            Before ({formatBytes(job.originalSize)})
          </span>
          <span class="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-brand-600/90 text-white text-[11px] font-bold backdrop-blur-sm">
            After ({formatBytes(job.compressedSize)})
          </span>
        </div>

        <div class="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3 bg-slate-50 dark:bg-slate-900/60">
          <div class="flex items-center gap-3">
            <span class="text-[11px] font-bold text-slate-500">Before</span>
            <input
              type="range"
              min={0}
              max={100}
              value={sliderPos}
              aria-label="Comparison split slider"
              onInput={(e) => setSliderPos(Number((e.target as HTMLInputElement).value))}
              class="flex-1 h-2 bg-slate-300 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-brand-600"
            />
            <span class="text-[11px] font-bold text-brand-500">After</span>
          </div>

          <div class="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              class="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => onDownload(job)}
              class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-sm transition-colors"
            >
              <Download class="w-3.5 h-3.5" />
              Download Optimized
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
