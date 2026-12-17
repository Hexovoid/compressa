import { useState, useRef } from 'preact/hooks';
import {
  FileCode2,
  Upload,
  Download,
  Copy,
  Check,
  Trash2,
  Sparkles,
} from 'lucide-preact';
import { optimizeSvgString, type SvgOptimizeResult } from '../engines/svgEngine';
import { formatBytes } from '../utils/formatters';

interface SvgItem {
  id: string;
  name: string;
  raw: string;
  result: SvgOptimizeResult;
  copied: boolean;
}

export function SvgOptimizerPanel() {
  const [items, setItems] = useState<SvgItem[]>([]);
  const [precision, setPrecision] = useState<number>(2);
  const [removeComments, setRemoveComments] = useState<boolean>(true);
  const [removeMetadata, setRemoveMetadata] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError(null);

    const nextItems: SvgItem[] = [];
    for (const file of Array.from(fileList)) {
      if (!file.name.toLowerCase().endsWith('.svg') && file.type !== 'image/svg+xml') {
        setError('Only .svg files are supported in the SVG Optimizer.');
        continue;
      }
      const raw = await file.text();
      const result = optimizeSvgString(raw, {
        precision,
        removeComments,
        removeMetadata,
      });
      nextItems.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        raw,
        result,
        copied: false,
      });
    }

    if (nextItems.length > 0) {
      setItems((prev) => [...prev, ...nextItems]);
    }
    if (inputRef.current) inputRef.current.value = '';
  };

  const reoptimizeAll = (
    nextPrecision: number,
    nextComments: boolean,
    nextMetadata: boolean
  ) => {
    setItems((prev) =>
      prev.map((item) => ({
        ...item,
        result: optimizeSvgString(item.raw, {
          precision: nextPrecision,
          removeComments: nextComments,
          removeMetadata: nextMetadata,
        }),
      }))
    );
  };

  const handleDownload = (item: SvgItem) => {
    const blob = new Blob([item.result.optimizedSvg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const base = item.name.replace(/\.svg$/i, '');
    link.download = `${base}-min.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  const handleCopy = async (item: SvgItem) => {
    try {
      await navigator.clipboard.writeText(item.result.optimizedSvg);
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, copied: true } : i))
      );
      setTimeout(() => {
        setItems((prev) =>
          prev.map((i) => (i.id === item.id ? { ...i, copied: false } : i))
        );
      }, 1800);
    } catch {
      setError('Clipboard permission denied in browser.');
    }
  };

  return (
    <div class="space-y-4">
      <div class="rounded-2xl bg-white dark:bg-surface-cardDark border border-dashed border-slate-300 dark:border-slate-700 p-6 sm:p-8 text-center">
        <div class="w-12 h-12 rounded-2xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 flex items-center justify-center mx-auto mb-3">
          <FileCode2 class="w-6 h-6" />
        </div>
        <h2 class="text-base sm:text-lg font-bold">SVG Optimizer &amp; Sanitizer</h2>
        <p class="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
          Minify vector code, strip editor metadata &amp; scripts, and round coordinates 100% locally in your browser.
        </p>

        <input
          ref={inputRef}
          type="file"
          accept=".svg,image/svg+xml"
          multiple
          class="hidden"
          onChange={(e) => handleFiles((e.target as HTMLInputElement).files)}
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          class="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold shadow-lg shadow-brand-600/20 active:scale-[0.98] transition-all"
        >
          <Upload class="w-4 h-4" />
          <span>Choose SVG Files</span>
        </button>

        {error && (
          <p class="mt-3 text-xs font-semibold text-rose-600 dark:text-rose-400">
            {error}
          </p>
        )}
      </div>

      {items.length > 0 && (
        <>
          <section class="rounded-2xl bg-white dark:bg-surface-cardDark border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm space-y-3">
            <div class="flex items-center justify-between">
              <label
                htmlFor="svg-precision"
                class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                Coordinate Precision
              </label>
              <span class="text-xs font-mono font-bold text-brand-600 dark:text-brand-400">
                {precision} decimals
              </span>
            </div>
            <input
              id="svg-precision"
              type="range"
              min={0}
              max={4}
              value={precision}
              onInput={(e) => {
                const next = Number((e.target as HTMLInputElement).value);
                setPrecision(next);
                reoptimizeAll(next, removeComments, removeMetadata);
              }}
              class="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-600"
            />
            <div class="flex flex-wrap gap-4 pt-1 text-xs font-medium text-slate-700 dark:text-slate-300">
              <label class="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={removeComments}
                  onChange={(e) => {
                    const checked = (e.target as HTMLInputElement).checked;
                    setRemoveComments(checked);
                    reoptimizeAll(precision, checked, removeMetadata);
                  }}
                  class="rounded accent-brand-600"
                />
                <span>Strip Comments</span>
              </label>
              <label class="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={removeMetadata}
                  onChange={(e) => {
                    const checked = (e.target as HTMLInputElement).checked;
                    setRemoveMetadata(checked);
                    reoptimizeAll(precision, removeComments, checked);
                  }}
                  class="rounded accent-brand-600"
                />
                <span>Strip Metadata &amp; Editor Tags</span>
              </label>
            </div>
          </section>

          <div class="space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                class="rounded-2xl bg-white dark:bg-surface-cardDark border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm space-y-3"
              >
                <div class="flex items-start justify-between gap-2">
                  <div class="min-w-0">
                    <p class="text-sm font-bold truncate text-slate-900 dark:text-white">
                      {item.name}
                    </p>
                    <div class="flex flex-wrap items-center gap-2 mt-1 text-xs font-mono text-slate-500 dark:text-slate-400">
                      <span>{formatBytes(item.result.originalBytes)}</span>
                      <span>&rarr;</span>
                      <span class="font-bold text-slate-900 dark:text-white">
                        {formatBytes(item.result.optimizedBytes)}
                      </span>
                      {item.result.reductionPercent > 0 && (
                        <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                          <Sparkles class="w-3 h-3" />
                          -{item.result.reductionPercent}%
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setItems((prev) => prev.filter((i) => i.id !== item.id))
                    }
                    class="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>

                <div class="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(item)}
                    class="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold"
                  >
                    {item.copied ? (
                      <>
                        <Check class="w-3.5 h-3.5 text-emerald-500" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy class="w-3.5 h-3.5" />
                        <span>Copy SVG</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownload(item)}
                    class="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold"
                  >
                    <Download class="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
