import { Zap, Loader2 } from 'lucide-preact';
import type { OutputFormat } from '../types/image';

export type FormatSelection = OutputFormat | 'original';

interface CompressionControlsProps {
  quality: number;
  onQualityChange: (quality: number) => void;
  format: FormatSelection;
  onFormatChange: (format: FormatSelection) => void;
  onCompress: () => void;
  isProcessing: boolean;
  imageCount: number;
}

const FORMAT_OPTIONS: { value: FormatSelection; label: string }[] = [
  { value: 'original', label: 'Original' },
  { value: 'image/webp', label: 'WebP' },
  { value: 'image/jpeg', label: 'JPEG' },
  { value: 'image/png', label: 'PNG' },
];

const QUALITY_PRESETS: { label: string; value: number }[] = [
  { label: 'Compact (45%)', value: 45 },
  { label: 'Balanced (75%)', value: 75 },
  { label: 'High (90%)', value: 90 },
];

export function CompressionControls({
  quality,
  onQualityChange,
  format,
  onFormatChange,
  onCompress,
  isProcessing,
  imageCount,
}: CompressionControlsProps) {
  return (
    <section class="rounded-2xl bg-white dark:bg-surface-cardDark border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-5">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <div class="flex items-center justify-between mb-2">
            <label
              htmlFor="quality-slider"
              class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              Compression Quality
            </label>
            <span class="text-sm font-mono font-bold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-950/70 px-2.5 py-0.5 rounded-lg">
              {quality}%
            </span>
          </div>

          <input
            id="quality-slider"
            type="range"
            min={10}
            max={100}
            step={1}
            value={quality}
            disabled={isProcessing}
            onInput={(e) => {
              const target = e.target as HTMLInputElement;
              onQualityChange(Number(target.value));
            }}
            class="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-600"
          />

          <div class="flex items-center gap-1.5 mt-2.5">
            {QUALITY_PRESETS.map((preset) => (
              <button
                key={preset.value}
                type="button"
                disabled={isProcessing}
                onClick={() => onQualityChange(preset.value)}
                class={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-semibold border transition-colors ${
                  quality === preset.value
                    ? 'bg-brand-50 dark:bg-brand-950/60 border-brand-500/50 text-brand-600 dark:text-brand-400'
                    : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span class="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
            Output Format
          </span>
          <div class="grid grid-cols-4 gap-1.5">
            {FORMAT_OPTIONS.map((opt) => {
              const selected = format === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  disabled={isProcessing}
                  onClick={() => onFormatChange(opt.value)}
                  class={`py-2.5 px-2 rounded-xl text-xs font-semibold border transition-all ${
                    selected
                      ? 'bg-brand-600 text-white border-brand-600 shadow-sm shadow-brand-600/25'
                      : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-brand-400/50'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          <p class="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
            {format === 'image/webp'
              ? 'WebP delivers up to 30% smaller files than JPEG with sharp detail.'
              : format === 'image/jpeg'
              ? 'Best for photos. Transparent areas fill with clean white.'
              : format === 'image/png'
              ? 'Preserves transparency with smart color-depth optimization.'
              : 'Keeps each image’s original format while reducing file size.'}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onCompress}
        disabled={isProcessing || imageCount === 0}
        class="w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-bold shadow-lg shadow-brand-600/25 active:scale-[0.99] transition-all"
      >
        {isProcessing ? (
          <>
            <Loader2 class="w-4 h-4 animate-spin" />
            <span>Optimizing {imageCount} {imageCount === 1 ? 'Image' : 'Images'}...</span>
          </>
        ) : (
          <>
            <Zap class="w-4 h-4" />
            <span>
              Optimize {imageCount} {imageCount === 1 ? 'Image' : 'Images'}
            </span>
          </>
        )}
      </button>
    </section>
  );
}
