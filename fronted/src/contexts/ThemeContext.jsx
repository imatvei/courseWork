import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const ThemeContext = createContext(null)

export const THEMES = [
  {
    id: 'light',
    label: 'Светлая',
    mode: 'light',
    swatch: ['#f6f7fb', '#4f46e5'],
  },
  {
    id: 'dark',
    label: 'Тёмная',
    mode: 'dark',
    swatch: ['#0d1424', '#6366f1'],
  },
  {
    id: 'warm-paper',
    label: 'Warm Paper',
    mode: 'light',
    swatch: ['#faf7f2', '#d97706'],
  },
  {
    id: 'forest',
    label: 'Forest',
    mode: 'light',
    swatch: ['#f3f7f4', '#059669'],
  },
  {
    id: 'midnight',
    label: 'Midnight',
    mode: 'dark',
    swatch: ['#0b1220', '#22d3ee'],
  },
]

export const ACCENTS = [
  { id: 'auto', label: 'Авто' },
  { id: 'indigo', label: 'Indigo', swatch: '#4f46e5' },
  { id: 'graphite', label: 'Graphite', swatch: '#475569' },
  { id: 'ocean', label: 'Ocean Blue', swatch: '#2563eb' },
  { id: 'copper', label: 'Copper', swatch: '#c2410c' },
]

const DEFAULT_THEME = 'light'
const DEFAULT_ACCENT = 'auto'

function getInitialTheme() {
  const stored = localStorage.getItem('theme')
  if (THEMES.some((theme) => theme.id === stored)) return stored
  return DEFAULT_THEME
}

function getInitialAccent() {
  const stored = localStorage.getItem('accent')
  if (ACCENTS.some((accent) => accent.id === stored)) return stored
  return DEFAULT_ACCENT
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme)
  const [accent, setAccent] = useState(getInitialAccent)

  const themeMeta = THEMES.find((item) => item.id === theme) || THEMES[0]
  const accentMeta = ACCENTS.find((item) => item.id === accent) || ACCENTS[0]
  const isDark = themeMeta.mode === 'dark'

  useEffect(() => {
    const root = document.documentElement

    root.classList.toggle('dark', isDark)

    if (theme === 'light') {
      root.removeAttribute('data-theme')
    } else {
      root.setAttribute('data-theme', theme)
    }

    if (accent === 'auto') {
      root.removeAttribute('data-accent')
    } else {
      root.setAttribute('data-accent', accent)
    }

    root.style.colorScheme = isDark ? 'dark' : 'light'

    localStorage.setItem('theme', theme)
    localStorage.setItem('accent', accent)

    const themeColor = document.querySelector('meta[name="theme-color"]')
    if (themeColor) themeColor.setAttribute('content', themeMeta.swatch[1])
  }, [theme, accent, isDark, themeMeta])

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const meta = THEMES.find((item) => item.id === prev)
      return meta?.mode === 'dark' ? 'light' : 'dark'
    })
  }, [])

  const value = useMemo(
    () => ({
      theme,
      accent,
      themeMeta,
      accentMeta,
      isDark,
      setTheme,
      setAccent,
      toggleTheme,
    }),
    [theme, accent, themeMeta, accentMeta, isDark, toggleTheme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>')
  return ctx
}

export default ThemeContext
