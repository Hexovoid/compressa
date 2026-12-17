import { Sliders, Target, Maximize2, FileCode2 } from 'lucide-preact';
import type { ToolMode } from '../types/image';

interface ModeTabsProps {
  activeMode: ToolMode;
  onSelectMode: (mode: ToolMode) => void;
}

interface TabItem {
  id: ToolMode;
  label: string;
  badge?: string;
  icon: typeof Sliders;
}

const TABS: TabItem[] = [
  { id: 'compress', label: 'Compress', icon: Sliders },
  { id: 'target-kb', label: 'Target KB', icon: Target },
  { id: 'resize', label: 'Resize', icon: Maximize2 },
  { id: 'svg', label: 'SVG', badge: 'Soon', icon: FileCode2 },
];

export function ModeTabs({ activeMode, onSelectMode }: ModeTabsProps) {
  return (
    <nav
      aria-label="Optimization modes"
      class="grid grid-cols-4 gap-1 p-1.5 rounded-2xl bg-slate-200/70 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800"
    >
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeMode === tab.id;

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onSelectMode(tab.id)}
            class={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 px-1.5 sm:px-3 py-2 rounded-xl text-[11px] sm:text-sm font-semibold transition-all duration-150 ${
              isActive
                ? 'bg-white dark:bg-slate-800 text-brand-600 dark:text-brand-400 shadow-sm ring-1 ring-slate-900/5 dark:ring-white/10'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Icon class="w-4 h-4 shrink-0" />
            <span class="truncate max-w-full">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
