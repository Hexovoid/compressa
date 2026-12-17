import { Sun, Moon } from 'lucide-preact';
import type { ThemeMode } from '../utils/theme';

interface ThemeToggleProps {
  theme: ThemeMode;
  onToggle: () => void;
}

export function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      class="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 border border-slate-200/90 dark:border-slate-700/80 shadow-sm hover:border-brand-500/50 active:scale-95 transition-all duration-150"
    >
      {isDark ? (
        <Sun class="w-4 h-4 text-amber-400" />
      ) : (
        <Moon class="w-4 h-4 text-slate-700" />
      )}
    </button>
  );
}
