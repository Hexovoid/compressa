import { Target, Loader2 } from 'lucide-preact';
import type { FormatSelection } from './CompressionControls';

interface TargetKbControlsProps {
  targetKb: number;
  onTargetKbChange: (kb: number) => void;
  format: FormatSelection;
  onFormatChange: (format: FormatSelection) => void;
  onCompressTarget: () => void;
  isProcessing: boolean;
  imageCount: number;
}

const KB_PRESETS = [20, 50, 100, 250];

const FORMAT_OPTIONS: { value: FormatSelection; label: string }[] = [
  { value: 'image/jpeg', label: 'JPEG' },
  { value: 'image/webp', label: 'WebP' },
  { value: 'original', label: 'Original' },
];

export function TargetKbControls({
  targetKb,
  onTargetKbChange,
  format,
  onFormatChange,
  onCompressTarget,
  isProcessing,
  imageCount,
}: TargetKbControlsProps) {
  return (
    <section class="rounded-2xl bg-white dark:bg-surface-cardDark border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-5">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <div class="flex items-center justify-between mb-2">
            <label
              htmlFor="custom-kb-input"
              class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              Maximum File Size (KB)
            </label>
            <span class="text-xs font-mono font-bold text-brand-600 dark:text-brand-400">
              &le; {targetKb} KB
            </span>
          </div>

          <div class="grid grid-cols-4 gap-1.5 mb-2.5">
            {KB_PRESETS.map((preset) => {
              const active = targetKb === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  disabled={isProcessing}
                  onClick={() => onTargetKbChange(preset)}
                  class={`py-2 px-2 rounded-xl text-xs font-mono font-bold border transition-all ${
                    active
                      ? 'bg-brand-600 text-white border-brand-600 shadow-sm shadow-brand-600/25'
                      : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-brand-400/50'
                  }`}
                >
                  {preset} KB
                </button>
              );
            })}
          </div>

          <div class="relative flex items-center">
            <input
              id="custom-kb-input"
              type="number"
              min={5}
              max={10000}
              step={1}
              value={targetKb}
              disabled={isProcessing}
              onInput={(e) => {
                const val = Number((e.target as HTMLInputElement).value);
                if (Number.isFinite(val) && val > 0) {
                  onTargetKbChange(Math.min(10000, Math.round(val)));
                }
              }}
              placeholder="Custom KB (e.g. 35)"
              class="w-full rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 pr-12 text-sm font-mono font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
            />
            <span class="absolute right-3.5 text-xs font-mono font-bold text-slate-400">
              KB
            </span>
          </div>
        </div>

        <div>
          <span class="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
            Target Output Format
          </span>
          <div class="grid grid-cols-3 gap-1.5">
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
          <p class="mt-2.5 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            Automatically adjusts quality first, and gently scales dimensions only if needed to meet your exact KB limit.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onCompressTarget}
        disabled={isProcessing || imageCount === 0 || targetKb < 2}
        class="w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-bold shadow-lg shadow-brand-600/25 active:scale-[0.99] transition-all"
      >
        {isProcessing ? (
          <>
            <Loader2 class="w-4 h-4 animate-spin" />
            <span>Fitting to &le; {targetKb} KB...</span>
          </>
        ) : (
          <>
            <Target class="w-4 h-4" />
            <span>
              Compress {imageCount} {imageCount === 1 ? 'Image' : 'Images'} to &le; {targetKb} KB
            </span>
          </>
        )}
      </button>
    </section>
  );
}
