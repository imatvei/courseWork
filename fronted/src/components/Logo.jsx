import { SparklesIcon } from '@heroicons/react/24/solid'

/**
 * Product mark used in the sidebar, auth screens and the mobile header.
 * `inverted` switches the wordmark to white for dark gradient panels.
 */
export default function Logo({ subtitle = 'Платформа идей', inverted = false, compact = false }) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 via-brand-600 to-violet-600 text-white shadow-glow">
        <SparklesIcon className="h-5 w-5" aria-hidden="true" />
        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-amber-300 ring-2 ring-white dark:ring-[#0d1424]" />
      </div>
      {!compact && (
        <div className="min-w-0">
          <p
            className={`font-display text-[15px] font-extrabold leading-tight tracking-tight ${
              inverted ? 'text-white' : 'text-slate-900 dark:text-white'
            }`}
          >
            Idea Platform
          </p>
          <p
            className={`text-[11px] font-medium ${
              inverted ? 'text-white/55' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {subtitle}
          </p>
        </div>
      )}
    </div>
  )
}
