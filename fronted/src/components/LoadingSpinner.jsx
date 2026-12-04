import { SparklesIcon } from '@heroicons/react/24/solid'

const SIZES = {
  sm: 'h-6 w-6 border-2',
  md: 'h-9 w-9 border-[3px]',
  lg: 'h-12 w-12 border-4',
  xl: 'h-16 w-16 border-4',
}

export default function LoadingSpinner({ fullScreen = false, size = 'md', text = 'Загрузка...' }) {
  const spinner = (
    <div
      className={`animate-spin rounded-full border-slate-200 border-t-brand-600 dark:border-white/10 dark:border-t-brand-400 ${SIZES[size] || SIZES.md}`}
      role="status"
      aria-label={text}
    />
  )

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 grid place-items-center bg-[#f6f7fb] dark:bg-[#070b16]">
        <div className="flex flex-col items-center gap-5">
          <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 via-brand-600 to-violet-600 text-white shadow-glow">
            <SparklesIcon className="h-6 w-6" />
            <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-amber-300 ring-2 ring-white dark:ring-[#070b16]" />
          </div>
          {spinner}
          {text && (
            <p className="font-display text-sm font-semibold text-slate-600 dark:text-slate-300">{text}</p>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-center justify-center px-6 py-16">
      <div className="flex flex-col items-center gap-4">
        {spinner}
        {text && <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{text}</p>}
      </div>
    </div>
  )
}
