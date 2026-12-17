import { StopCircle, Archive, Loader2, CheckCircle2 } from 'lucide-preact';

interface BatchProgressBarProps {
  isProcessing: boolean;
  isZipping: boolean;
  processedCount: number;
  totalCount: number;
  completedCount: number;
  currentFileName?: string;
  onCancel: () => void;
  onDownloadZip: () => void;
}

export function BatchProgressBar({
  isProcessing,
  isZipping,
  processedCount,
  totalCount,
  completedCount,
  currentFileName,
  onCancel,
  onDownloadZip,
}: BatchProgressBarProps) {
  const percent =
    totalCount > 0 ? Math.min(100, Math.round((processedCount / totalCount) * 100)) : 0;

  if (!isProcessing && completedCount < 2) {
    return null;
  }

  return (
    <section class="rounded-2xl bg-white dark:bg-surface-cardDark border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm space-y-3">
      {isProcessing ? (
        <>
          <div class="flex items-center justify-between gap-3">
            <div class="min-w-0 flex items-center gap-2">
              <Loader2 class="w-4 h-4 text-brand-500 animate-spin shrink-0" />
              <div class="min-w-0">
                <p class="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                  Processing {processedCount} of {totalCount} ({percent}%)
                </p>
                {currentFileName && (
                  <p class="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    Current: {currentFileName}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onCancel}
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold transition-colors shrink-0"
            >
              <StopCircle class="w-3.5 h-3.5" />
              <span>Cancel</span>
            </button>
          </div>

          <div class="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              class="h-full bg-brand-600 transition-all duration-200 ease-out rounded-full"
              style={{ width: `${percent}%` }}
            />
          </div>
        </>
      ) : (
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="flex items-center gap-2 text-xs sm:text-sm font-semibold text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 class="w-4 h-4 shrink-0" />
            <span>{completedCount} optimized images ready for batch download</span>
          </div>

          <button
            type="button"
            disabled={isZipping}
            onClick={onDownloadZip}
            class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs sm:text-sm font-bold shadow-md shadow-emerald-600/20 transition-all active:scale-[0.98]"
          >
            {isZipping ? (
              <>
                <Loader2 class="w-4 h-4 animate-spin" />
                <span>Building ZIP...</span>
              </>
            ) : (
              <>
                <Archive class="w-4 h-4" />
                <span>Download All as ZIP ({completedCount})</span>
              </>
            )}
          </button>
        </div>
      )}
    </section>
  );
}
