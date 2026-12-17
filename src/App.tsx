import { useState, useEffect, useRef } from 'preact/hooks';
import { Lock, AlertCircle, X, Trash2, FileImage, Sparkles } from 'lucide-preact';
import { BrandLogo } from './components/BrandLogo';
import { ThemeToggle } from './components/ThemeToggle';
import { ModeTabs } from './components/ModeTabs';
import { UploadDropzone } from './components/UploadDropzone';
import {
  CompressionControls,
  type FormatSelection,
} from './components/CompressionControls';
import { TargetKbControls } from './components/TargetKbControls';
import { ResizeControls, type ResizeConfig } from './components/ResizeControls';
import { BatchProgressBar } from './components/BatchProgressBar';
import { ImageResultCard } from './components/ImageResultCard';
import { CompareModal } from './components/CompareModal';
import { SvgOptimizerPanel } from './components/SvgOptimizerPanel';
import { getInitialTheme, applyTheme, type ThemeMode } from './utils/theme';
import {
  formatBytes,
  generateJobId,
  calculateReductionPercent,
} from './utils/formatters';
import {
  compressImageFile,
  buildOutputFilename,
} from './engines/compressionEngine';
import { compressToTargetKb } from './engines/targetKbEngine';
import { downloadJobsAsZip } from './utils/zipExporter';
import { scanMetadata } from './utils/exifInspector';
import {
  MAX_BATCH_FILES,
  SUPPORTED_RASTER_TYPES,
  type ImageJob,
  type ToolMode,
} from './types/image';

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => getInitialTheme());
  const [activeMode, setActiveMode] = useState<ToolMode>('compress');
  const [jobs, setJobs] = useState<ImageJob[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const [quality, setQuality] = useState<number>(75);
  const [outputFormat, setOutputFormat] = useState<FormatSelection>('original');

  const [targetKb, setTargetKb] = useState<number>(50);
  const [targetFormat, setTargetFormat] = useState<FormatSelection>('image/jpeg');

  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isZipping, setIsZipping] = useState<boolean>(false);
  const [processedCount, setProcessedCount] = useState<number>(0);
  const [currentFileName, setCurrentFileName] = useState<string | undefined>(undefined);
  const [compareJobId, setCompareJobId] = useState<string | null>(null);

  const cancelRequestedRef = useRef<boolean>(false);
  const jobsRef = useRef<ImageJob[]>(jobs);
  jobsRef.current = jobs;

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    return () => {
      jobsRef.current.forEach((job) => {
        URL.revokeObjectURL(job.previewUrl);
        if (job.compressedUrl) URL.revokeObjectURL(job.compressedUrl);
      });
    };
  }, []);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleCancelBatch = () => {
    cancelRequestedRef.current = true;
    setNotice('Cancelling batch after current image finishes...');
  };

  const handleFilesSelected = (incomingFiles: File[]) => {
    setNotice(null);

    const availableSlots = MAX_BATCH_FILES - jobs.length;
    if (availableSlots <= 0) {
      setNotice(`Maximum ${MAX_BATCH_FILES} images allowed per batch.`);
      return;
    }

    const validFiles: File[] = [];
    let rejectedCount = 0;

    for (const file of incomingFiles) {
      const normalizedType = file.type.toLowerCase();
      if (
        SUPPORTED_RASTER_TYPES.includes(
          normalizedType as (typeof SUPPORTED_RASTER_TYPES)[number]
        )
      ) {
        validFiles.push(file);
      } else {
        rejectedCount++;
      }
    }

    const slicedFiles = validFiles.slice(0, availableSlots);
    const skippedDueToLimit = validFiles.length - slicedFiles.length;

    const warnings: string[] = [];
    if (rejectedCount > 0) {
      warnings.push(
        `${rejectedCount} unsupported file${rejectedCount > 1 ? 's' : ''} skipped (only JPEG, PNG, WebP allowed).`
      );
    }
    if (skippedDueToLimit > 0) {
      warnings.push(
        `${skippedDueToLimit} image${skippedDueToLimit > 1 ? 's' : ''} skipped due to the ${MAX_BATCH_FILES}-image batch limit.`
      );
    }
    if (warnings.length > 0) {
      setNotice(warnings.join(' '));
    }

    if (slicedFiles.length === 0) return;

    const newJobs: ImageJob[] = slicedFiles.map((file) => ({
      id: generateJobId(),
      file,
      name: file.name,
      originalSize: file.size,
      originalType: file.type,
      previewUrl: URL.createObjectURL(file),
      status: 'queued',
      progress: 0,
    }));

    setJobs((prev) => [...prev, ...newJobs]);

    newJobs.forEach((job) => {
      const img = new Image();
      img.onload = () => {
        setJobs((prev) =>
          prev.map((item) =>
            item.id === job.id
              ? { ...item, width: img.naturalWidth, height: img.naturalHeight }
              : item
          )
        );
      };
      img.src = job.previewUrl;

      scanMetadata(job.file).then((meta) => {
        setJobs((prev) =>
          prev.map((item) =>
            item.id === job.id
              ? {
                  ...item,
                  originalHasExif: meta.hasExif,
                  originalHasGps: meta.hasGps,
                }
              : item
          )
        );
      });
    });
  };

  const runBatch = async (
    processor: (item: ImageJob) => Promise<{
      blob: Blob;
      width: number;
      height: number;
      outputFormat: ImageJob['outputFormat'];
      targetReached?: boolean;
      statusNote?: string;
    }>
  ) => {
    if (jobs.length === 0 || isProcessing) return;
    cancelRequestedRef.current = false;
    setIsProcessing(true);
    setProcessedCount(0);
    setNotice(null);

    const snapshot = [...jobs];
    let doneSoFar = 0;

    for (const item of snapshot) {
      if (cancelRequestedRef.current) {
        setNotice(`Batch cancelled (${doneSoFar} of ${snapshot.length} processed).`);
        break;
      }

      setCurrentFileName(item.name);
      setJobs((prev) =>
        prev.map((j) =>
          j.id === item.id
            ? {
                ...j,
                status: 'processing',
                errorMessage: undefined,
                statusNote: undefined,
                targetReached: undefined,
              }
            : j
        )
      );

      try {
        const result = await processor(item);
        const outputMeta = await scanMetadata(result.blob);
        const nextUrl = URL.createObjectURL(result.blob);

        setJobs((prev) =>
          prev.map((j) => {
            if (j.id !== item.id) return j;
            if (j.compressedUrl) URL.revokeObjectURL(j.compressedUrl);
            return {
              ...j,
              status: 'done',
              progress: 100,
              width: result.width,
              height: result.height,
              compressedBlob: result.blob,
              compressedUrl: nextUrl,
              compressedSize: result.blob.size,
              outputFormat: result.outputFormat,
              metadataStripped: !outputMeta.hasExif && !outputMeta.hasGps,
              targetReached: result.targetReached,
              statusNote: result.statusNote,
            };
          })
        );
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Unexpected optimization error.';
        setJobs((prev) =>
          prev.map((j) =>
            j.id === item.id ? { ...j, status: 'error', errorMessage: message } : j
          )
        );
      }

      doneSoFar++;
      setProcessedCount(doneSoFar);
    }

    setCurrentFileName(undefined);
    setIsProcessing(false);
    cancelRequestedRef.current = false;
  };

  const handleCompressAll = () =>
    runBatch((item) =>
      compressImageFile(item.file, {
        quality: quality / 100,
        format: outputFormat,
      })
    );

  const handleTargetKbAll = () =>
    runBatch((item) =>
      compressToTargetKb(item.file, {
        targetKb,
        format: targetFormat,
      })
    );

  const handleResizeAll = (config: ResizeConfig) =>
    runBatch((item) => {
      let finalW = config.width;
      let finalH = config.height;
      if (
        config.lockAspectRatio &&
        item.width &&
        item.height &&
        item.width > 0 &&
        item.height > 0
      ) {
        const itemRatio = item.width / item.height;
        finalH = Math.max(1, Math.round(config.width / itemRatio));
      }

      return compressImageFile(item.file, {
        quality: config.quality / 100,
        format: config.format,
        targetWidth: finalW,
        targetHeight: finalH,
      }).then((res) => ({
        ...res,
        statusNote: `Resized to ${res.width}×${res.height} px`,
      }));
    });

  const handleDownloadSingle = (job: ImageJob) => {
    if (!job.compressedUrl || !job.outputFormat) return;
    const link = document.createElement('a');
    link.href = job.compressedUrl;
    link.download = buildOutputFilename(job.name, job.outputFormat);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadZip = async () => {
    if (isZipping) return;
    setIsZipping(true);
    setNotice(null);
    try {
      await downloadJobsAsZip(jobs);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Failed to generate ZIP archive.');
    } finally {
      setIsZipping(false);
    }
  };

  const handleRemoveJob = (id: string) => {
    if (compareJobId === id) setCompareJobId(null);
    setJobs((prev) => {
      const target = prev.find((j) => j.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
        if (target.compressedUrl) URL.revokeObjectURL(target.compressedUrl);
      }
      return prev.filter((j) => j.id !== id);
    });
  };

  const handleClearAll = () => {
    setCompareJobId(null);
    jobs.forEach((job) => {
      URL.revokeObjectURL(job.previewUrl);
      if (job.compressedUrl) URL.revokeObjectURL(job.compressedUrl);
    });
    setJobs([]);
    setNotice(null);
    setProcessedCount(0);
  };

  const totalOriginalBytes = jobs.reduce((sum, j) => sum + j.originalSize, 0);
  const completedJobs = jobs.filter(
    (j) => j.status === 'done' && j.compressedSize !== undefined
  );
  const totalCompressedBytes = completedJobs.reduce(
    (sum, j) => sum + (j.compressedSize ?? j.originalSize),
    0
  );
  const totalComparedOriginal = completedJobs.reduce(
    (sum, j) => sum + j.originalSize,
    0
  );
  const totalSavingsPercent =
    completedJobs.length > 0
      ? calculateReductionPercent(totalComparedOriginal, totalCompressedBytes)
      : 0;

  const activeCompareJob = jobs.find((j) => j.id === compareJobId) ?? null;
  const firstJob = jobs[0];

  return (
    <div class="min-h-screen flex flex-col justify-between bg-slate-50 dark:bg-surface-dark text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <header class="sticky top-0 z-30 backdrop-blur-md bg-slate-50/85 dark:bg-surface-dark/85 border-b border-slate-200/70 dark:border-slate-800/80">
        <div class="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <BrandLogo />
          <div class="flex items-center gap-2.5">
            <span class="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <Lock class="w-3 h-3" />
              Local-Only Mode
            </span>
            <ThemeToggle theme={theme} onToggle={handleToggleTheme} />
          </div>
        </div>
      </header>

      <main class="max-w-4xl mx-auto w-full px-4 py-6 space-y-5 flex-1">
        <ModeTabs activeMode={activeMode} onSelectMode={setActiveMode} />

        {notice && (
          <div
            role="alert"
            class="flex items-start justify-between gap-3 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs sm:text-sm"
          >
            <div class="flex items-start gap-2.5">
              <AlertCircle class="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <span>{notice}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Dismiss alert"
              class="p-1 rounded-lg hover:bg-amber-500/20 transition-colors"
            >
              <X class="w-4 h-4" />
            </button>
          </div>
        )}

        {activeMode === 'svg' ? (
          <SvgOptimizerPanel />
        ) : jobs.length === 0 ? (
          <UploadDropzone
            currentCount={jobs.length}
            onFilesSelected={handleFilesSelected}
          />
        ) : (
          <div class="space-y-4">
            {activeMode === 'compress' ? (
              <CompressionControls
                quality={quality}
                onQualityChange={setQuality}
                format={outputFormat}
                onFormatChange={setOutputFormat}
                onCompress={handleCompressAll}
                isProcessing={isProcessing}
                imageCount={jobs.length}
              />
            ) : activeMode === 'target-kb' ? (
              <TargetKbControls
                targetKb={targetKb}
                onTargetKbChange={setTargetKb}
                format={targetFormat}
                onFormatChange={setTargetFormat}
                onCompressTarget={handleTargetKbAll}
                isProcessing={isProcessing}
                imageCount={jobs.length}
              />
            ) : (
              <ResizeControls
                referenceWidth={firstJob?.width}
                referenceHeight={firstJob?.height}
                onResize={handleResizeAll}
                isProcessing={isProcessing}
                imageCount={jobs.length}
              />
            )}

            <BatchProgressBar
              isProcessing={isProcessing}
              isZipping={isZipping}
              processedCount={processedCount}
              totalCount={jobs.length}
              completedCount={completedJobs.length}
              currentFileName={currentFileName}
              onCancel={handleCancelBatch}
              onDownloadZip={handleDownloadZip}
            />

            <div class="flex flex-wrap items-center justify-between gap-2 px-1">
              <div class="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-semibold">
                <FileImage class="w-4 h-4 text-brand-500" />
                <span>
                  {jobs.length} {jobs.length === 1 ? 'Image' : 'Images'}
                </span>
                <span class="text-slate-400 dark:text-slate-500 font-mono text-xs">
                  ({formatBytes(totalOriginalBytes)})
                </span>
                {completedJobs.length > 0 && totalSavingsPercent > 0 && (
                  <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    <Sparkles class="w-3 h-3" />
                    Total Saved: {totalSavingsPercent}%
                  </span>
                )}
              </div>

              <button
                type="button"
                disabled={isProcessing}
                onClick={handleClearAll}
                class="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 disabled:opacity-50 px-2.5 py-1.5 rounded-lg transition-colors"
              >
                <Trash2 class="w-3.5 h-3.5" />
                Clear All
              </button>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {jobs.map((job) => (
                <ImageResultCard
                  key={job.id}
                  job={job}
                  onRemove={handleRemoveJob}
                  onDownload={handleDownloadSingle}
                  onCompare={(target) => setCompareJobId(target.id)}
                />
              ))}
            </div>

            <UploadDropzone
              currentCount={jobs.length}
              onFilesSelected={handleFilesSelected}
              compact
            />
          </div>
        )}
      </main>

      <CompareModal
        job={activeCompareJob}
        onClose={() => setCompareJobId(null)}
        onDownload={handleDownloadSingle}
      />

      <footer class="border-t border-slate-200/70 dark:border-slate-800/80 py-5 px-4 mt-8">
        <div class="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>&copy; {new Date().getFullYear()} COMPRESSA. All rights reserved.</span>
          <span>100% Client-Side Image Optimization</span>
        </div>
      </footer>
    </div>
  );
}
