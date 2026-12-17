interface BrandLogoProps {
  size?: 'sm' | 'md';
}

export function BrandLogo({ size = 'md' }: BrandLogoProps) {
  const iconDimensions = size === 'sm' ? 'w-8 h-8' : 'w-10 h-10';

  return (
    <div class="flex items-center gap-3 select-none">
      <div
        class={`${iconDimensions} rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-lg shadow-brand-600/25 ring-1 ring-white/15 shrink-0`}
      >
        <svg
          viewBox="0 0 64 64"
          fill="none"
          class="w-6 h-6"
          aria-hidden="true"
        >
          <path
            d="M20 16H15C13.8954 16 13 16.8954 13 18V23M44 16H49C50.1046 16 51 16.8954 51 18V23M20 48H15C13.8954 48 13 47.1046 13 46V41M44 48H49C50.1046 48 51 47.1046 51 46V41"
            stroke="#ffffff"
            stroke-width="4"
            stroke-linecap="round"
            stroke-linejoin="round"
            opacity="0.75"
          />
          <circle cx="32" cy="32" r="10.5" stroke="#ffffff" stroke-width="4.2" />
          <circle cx="32" cy="32" r="3.5" fill="#ffffff" />
        </svg>
      </div>

      <div class="flex flex-col">
        <div class="flex items-center gap-1.5">
          <span class="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-none">
            COMPRESSA
          </span>
        </div>
        <span class="text-[11px] font-medium text-slate-500 dark:text-slate-400 tracking-wide mt-1 leading-none">
          Optimize Smarter. Stay Private.
        </span>
      </div>
    </div>
  );
}
