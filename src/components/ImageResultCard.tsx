import {
  Download,
  Eye,
  X,
  Loader2,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Info,
  ShieldCheck,
} from 'lucide-preact';
import type { ImageJob } from '../types/image';
import { formatBytes, calculateReductionPercent } from '../utils/formatters';
import { getExtensionForFormat } from '../engines/compressionEngine';

interface ImageResultCardProps {
  job: ImageJob;
  onRemove: (id: string) => void;
  onDownload: (job: ImageJob) => void;
  onCompare: (job: ImageJob) => void;
}

export function ImageResultCard({
  job,
  onRemove,
  onDownload,
  onCompare,
}: ImageResultCardProps) {
  const isDone = job.status === 'done' && job.compressedSize !== undefined;
  const reduction = isDone
    ? calculateReductionPercent(job.originalSize, job.compressedSize!)
    : 0;
  const isSmaller = reduction > 0;

  return (
    <div class="rounded-2xl bg-white dark:bg-surface-cardDark border border-slate-200/80 dark:border-slate-800 p-3.5 shadow-sm flex flex-col justify-between gap-3">
      <div class="flex items-start gap-3">
        <div class="relative w-16 h-16 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 shrink-0">
          <img
            src={job.compressedUrl || job.previewUrl}
            alt={job.name}
            class="w-full h-full object-cover"
          />
          {job.status === 'processing' && (
            <div class="absolute inset-0 bg-slate-950/60 flex items-center justify-center">
              <Loader2 class="w-5 h-5 text-white animate-spin" />
            </div>
          )}
        </div>

        <div class="min-w-0 flex-1">
          <div class="flex items-start justify-between gap-2">
            <p class="text-xs sm:text-sm font-bold truncate text-slate-900 dark:text-white">
              {job.name}
            </p>
            <button
              type="button"
              onClick={() => onRemove(job.id)}
              aria-label={`Remove ${job.name}`}
              class="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
            >
              <X class="w-4 h-4" />
            </button>
          </div>

          <div class="flex flex-wrap items-center gap-1.5 mt-1 text-[11px] font-mono text-slate-500 dark:text-slate-400">
            <span>{formatBytes(job.originalSize)}</span>
            {isDone && (
              <>
                <ArrowRight class="w-3 h-3 text-slate-400" />
                <span class="font-bold text-slate-900 dark:text-white">
                  {formatBytes(job.compressedSize!)}
                </span>
              </>
            )}
            {job.width && job.height && (
              <>
                <span>&bull;</span>
                <span>
                  {job.width}&times;{job.height}
                </span>
              </>
            )}
          </div>

          <div class="mt-2 flex flex-wrap items-center gap-1.5">
            {job.status === 'queued' && (
              <span class="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {job.originalHasGps
                  ? 'Contains GPS & EXIF (will be stripped)'
                  : job.originalHasExif
                  ? 'Contains EXIF (will be stripped)'
                  : 'Ready to optimize'}
              </span>
            )}

            {job.status === 'processing' && (
              <span class="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-600 dark:text-brand-400">
                Optimizing locally...
              </span>
            )}

            {job.status === 'error' && (
              <span class="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                <AlertTriangle class="w-3.5 h-3.5 shrink-0" />
                {job.errorMessage || 'Compression failed'}
              </span>
            )}

            {isDone && (
              <>
                {isSmaller ? (
                  <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 class="w-3 h-3" />
                    -{reduction}% Saved
                  </span>
                ) : (
                  <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-500/15 text-amber-600 dark:text-amber-400">
                    Already Optimized (+{Math.abs(reduction)}%)
                  </span>
                )}

                {job.outputFormat && (
                  <span class="uppercase px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {getExtensionForFormat(job.outputFormat)}
                  </span>
                )}

                {job.metadataStripped && (
                  <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-sky-500/15 text-sky-600 dark:text-sky-400">
                    <ShieldCheck class="w-3 h-3" />
                    {job.originalHasGps ? 'GPS & EXIF Stripped' : 'EXIF Stripped'}
                  </span>
                )}
              </>
            )}
          </div>

          {isDone && job.statusNote && (
            <p
              class={`mt-1.5 flex items-start gap-1 text-[11px] leading-snug ${
                job.targetReached === false
                  ? 'text-amber-600 dark:text-amber-400 font-medium'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Info class="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{job.statusNote}</span>
            </p>
          )}
        </div>
      </div>

      {isDone && (
        <div class="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
          <button
            type="button"
            onClick={() => onCompare(job)}
            class="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800/90 hover:bg-slate-200/80 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors"
          >
            <Eye class="w-3.5 h-3.5" />
            <span>Compare</span>
          </button>
          <button
            type="button"
            onClick={() => onDownload(job)}
            class="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-sm shadow-brand-600/20 transition-colors"
          >
            <Download class="w-3.5 h-3.5" />
            <span>Download</span>
          </button>
        </div>
      )}
    </div>
  );
}
