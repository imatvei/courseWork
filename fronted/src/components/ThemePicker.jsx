import { useEffect, useRef, useState } from 'react'
import { CheckIcon, SwatchIcon } from '@heroicons/react/24/outline'
import { ACCENTS, THEMES, useTheme } from '../contexts/ThemeContext'

function ThemeSwatch({ colors, className = '' }) {
  return (
    <span
      className={`inline-block h-5 w-5 shrink-0 rounded-full border border-line shadow-sm ${className}`}
      style={{
        background: `linear-gradient(135deg, ${colors[0]} 0%, ${colors[1]} 100%)`,
      }}
      aria-hidden="true"
    />
  )
}

export default function ThemePicker() {
  const { theme, accent, themeMeta, accentMeta, setTheme, setAccent } = useTheme()
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined

    const handlePointer = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    const handleKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', handlePointer)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handlePointer)
      document.removeEventListener('keydown', handleKey)
    }
  }, [open])

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="btn btn-secondary btn-icon"
        aria-label="Выбор темы оформления"
        aria-haspopup="dialog"
        aria-expanded={open}
        title={`Тема: ${themeMeta.label}${accent === 'auto' ? '' : ` · ${accentMeta.label}`}`}
      >
        <SwatchIcon className="h-[18px] w-[18px]" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Настройки оформления"
          className="absolute right-0 z-50 mt-2 w-[19rem] rounded-2xl border border-line bg-surface p-4 shadow-lift"
        >
          <p className="eyebrow mb-2">Тема</p>
          <div className="space-y-1">
            {THEMES.map((item) => {
              const active = theme === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTheme(item.id)}
                  aria-pressed={active}
                  className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left text-sm transition ${
                    active
                      ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200'
                      : 'text-fg-muted hover:bg-surface-2 hover:text-fg'
                  }`}
                >
                  <ThemeSwatch colors={item.swatch} />
                  <span className="flex-1 font-medium">{item.label}</span>
                  <span className="text-[10px] uppercase tracking-wide text-fg-subtle">
                    {item.mode === 'dark' ? 'dark' : 'light'}
                  </span>
                  {active && <CheckIcon className="h-4 w-4 shrink-0" />}
                </button>
              )
            })}
          </div>

          <div className="my-3 border-t border-line-soft" />

          <div className="mb-2 flex items-baseline justify-between gap-2">
            <p className="eyebrow">Акцент</p>
            <span className="text-[10px] text-fg-subtle">Авто = цвет темы</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {ACCENTS.map((item) => {
              const active = accent === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setAccent(item.id)}
                  aria-pressed={active}
                  className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'border-brand-300 bg-brand-50 text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-200'
                      : 'border-line text-fg-muted hover:bg-surface-2 hover:text-fg'
                  }`}
                >
                  {item.id === 'auto' ? (
                    <span className="h-3 w-3 rounded-full border border-dashed border-current" />
                  ) : (
                    <span
                      className="h-3 w-3 rounded-full border border-black/10"
                      style={{ backgroundColor: item.swatch }}
                    />
                  )}
                  {item.label}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
