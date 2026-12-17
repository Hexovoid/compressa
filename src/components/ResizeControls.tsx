import { useState, useEffect } from 'preact/hooks';
import { Maximize2, Link2, Unlink2, Loader2 } from 'lucide-preact';
import type { FormatSelection } from './CompressionControls';

export interface ResizeConfig {
  width: number;
  height: number;
  lockAspectRatio: boolean;
  quality: number;
  format: FormatSelection;
}

interface ResizeControlsProps {
  referenceWidth?: number;
  referenceHeight?: number;
  onResize: (config: ResizeConfig) => void;
  isProcessing: boolean;
  imageCount: number;
}

const FORMAT_OPTIONS: { value: FormatSelection; label: string }[] = [
  { value: 'original', label: 'Original' },
  { value: 'image/webp', label: 'WebP' },
  { value: 'image/jpeg', label: 'JPEG' },
  { value: 'image/png', label: 'PNG' },
];

export function ResizeControls({
  referenceWidth,
  referenceHeight,
  onResize,
  isProcessing,
  imageCount,
}: ResizeControlsProps) {
  const baseW = referenceWidth && referenceWidth > 0 ? referenceWidth : 1080;
  const baseH = referenceHeight && referenceHeight > 0 ? referenceHeight : 1080;

  const [width, setWidth] = useState<number>(baseW);
  const [height, setHeight] = useState<number>(baseH);
  const [lockAspect, setLockAspect] = useState<boolean>(true);
  const [quality, setQuality] = useState<number>(85);
  const [format, setFormat] = useState<FormatSelection>('original');

  useEffect(() => {
    if (referenceWidth && referenceHeight) {
      setWidth(referenceWidth);
      setHeight(referenceHeight);
    }
  }, [referenceWidth, referenceHeight]);

  const aspectRatio = baseW / baseH;

  const handleWidthChange = (raw: string) => {
    const parsed = Math.round(Number(raw));
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setWidth(0);
      return;
    }
    const clampedW = Math.min(8000, parsed);
    setWidth(clampedW);
    if (lockAspect) {
      setHeight(Math.max(1, Math.round(clampedW / aspectRatio)));
    }
  };

  const handleHeightChange = (raw: string) => {
    const parsed = Math.round(Number(raw));
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setHeight(0);
      return;
    }
    const clampedH = Math.min(8000, parsed);
    setHeight(clampedH);
    if (lockAspect) {
      setWidth(Math.max(1, Math.round(clampedH * aspectRatio)));
    }
  };

  const applyPreset = (presetType: 'half' | 'hd' | 'square' | 'passport') => {
    if (presetType === 'half') {
      const nextW = Math.max(1, Math.round(baseW * 0.5));
      const nextH = Math.max(1, Math.round(baseH * 0.5));
      setLockAspect(true);
      setWidth(nextW);
      setHeight(nextH);
    } else if (presetType === 'hd') {
      setLockAspect(true);
      if (baseW >= baseH) {
        setWidth(1920);
        setHeight(Math.max(1, Math.round(1920 / aspectRatio)));
      } else {
        setHeight(1920);
        setWidth(Math.max(1, Math.round(1920 * aspectRatio)));
      }
    } else if (presetType === 'square') {
      setLockAspect(false);
      setWidth(1080);
      setHeight(1080);
    } else if (presetType === 'passport') {
      setLockAspect(false);
      setWidth(600);
      setHeight(600);
    }
  };

  const isValidDimensions = width >= 16 && height >= 16;

  return (
    <section class="rounded-2xl bg-white dark:bg-surface-cardDark border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-5">
      <div>
        <span class="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
          Quick Dimension Presets
        </span>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          <button
            type="button"
            disabled={isProcessing}
            onClick={() => applyPreset('half')}
            class="py-2 px-2.5 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-brand-400/60 transition-colors"
          >
            50% Scale
          </button>
          <button
            type="button"
            disabled={isProcessing}
            onClick={() => applyPreset('hd')}
            class="py-2 px-2.5 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-brand-400/60 transition-colors"
          >
            Full HD (1920px)
          </button>
          <button
            type="button"
            disabled={isProcessing}
            onClick={() => applyPreset('square')}
            class="py-2 px-2.5 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-brand-400/60 transition-colors"
          >
            Square (1080&times;1080)
          </button>
          <button
            type="button"
            disabled={isProcessing}
            onClick={() => applyPreset('passport')}
            class="py-2 px-2.5 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-brand-400/60 transition-colors"
          >
            ID / Square (600px)
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <div class="flex items-center justify-between mb-2">
            <span class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Dimensions (Pixels)
            </span>
            <button
              type="button"
              onClick={() => setLockAspect((prev) => !prev)}
              class={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold border transition-colors ${
                lockAspect
                  ? 'bg-brand-50 dark:bg-brand-950/60 border-brand-500/40 text-brand-600 dark:text-brand-400'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
              }`}
            >
              {lockAspect ? (
                <>
                  <Link2 class="w-3 h-3" />
                  <span>Ratio Locked</span>
                </>
              ) : (
                <>
                  <Unlink2 class="w-3 h-3" />
                  <span>Unlocked</span>
                </>
              )}
            </button>
          </div>

          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <label
                htmlFor="resize-width"
                class="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1"
              >
                Width (px)
              </label>
              <input
                id="resize-width"
                type="number"
                min={16}
                max={8000}
                value={width || ''}
                disabled={isProcessing}
                onInput={(e) => handleWidthChange((e.target as HTMLInputElement).value)}
                class="w-full rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 px-3 py-2 text-sm font-mono font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label
                htmlFor="resize-height"
                class="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1"
              >
                Height (px)
              </label>
              <input
                id="resize-height"
                type="number"
                min={16}
                max={8000}
                value={height || ''}
                disabled={isProcessing}
                onInput={(e) => handleHeightChange((e.target as HTMLInputElement).value)}
                class="w-full rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 px-3 py-2 text-sm font-mono font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>
        </div>

        <div class="space-y-3">
          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label
                htmlFor="resize-quality"
                class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                Export Quality
              </label>
              <span class="text-xs font-mono font-bold text-brand-600 dark:text-brand-400">
                {quality}%
              </span>
            </div>
            <input
              id="resize-quality"
              type="range"
              min={20}
              max={100}
              value={quality}
              disabled={isProcessing}
              onInput={(e) => setQuality(Number((e.target as HTMLInputElement).value))}
              class="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-600"
            />
          </div>

          <div>
            <span class="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Format
            </span>
            <div class="grid grid-cols-4 gap-1.5">
              {FORMAT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  disabled={isProcessing}
                  onClick={() => setFormat(opt.value)}
                  class={`py-1.5 px-2 rounded-xl text-xs font-semibold border transition-all ${
                    format === opt.value
                      ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        disabled={isProcessing || imageCount === 0 || !isValidDimensions}
        onClick={() =>
          onResize({
            width,
            height,
            lockAspectRatio: lockAspect,
            quality,
            format,
          })
        }
        class="w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-bold shadow-lg shadow-brand-600/25 active:scale-[0.99] transition-all"
      >
        {isProcessing ? (
          <>
            <Loader2 class="w-4 h-4 animate-spin" />
            <span>Resizing {imageCount} {imageCount === 1 ? 'Image' : 'Images'}...</span>
          </>
        ) : (
          <>
            <Maximize2 class="w-4 h-4" />
            <span>
              Resize {imageCount} {imageCount === 1 ? 'Image' : 'Images'} to {width}&times;{height}
            </span>
          </>
        )}
      </button>
    </section>
  );
}
