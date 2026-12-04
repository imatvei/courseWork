import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRightOnRectangleIcon,
  Bars3Icon,
  ChartBarIcon,
  ClockIcon,
  Cog6ToothIcon,
  LightBulbIcon,
  MoonIcon,
  RocketLaunchIcon,
  ShieldCheckIcon,
  SparklesIcon,
  Squares2X2Icon,
  SunIcon,
  UserCircleIcon,
  UserGroupIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline'
import Logo from './Logo'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'
import { useNotification } from '../contexts/NotificationContext'

const NAV_SECTIONS = [
  {
    label: 'Обзор',
    items: [
      { to: '/dashboard', label: 'Дашборд', icon: Squares2X2Icon },
      { to: '/analytics', label: 'Аналитика', icon: ChartBarIcon },
      { to: '/ai-generate', label: 'AI-студия', icon: SparklesIcon, accent: true },
    ],
  },
  {
    label: 'Рабочее пространство',
    items: [
      { to: '/ideas', label: 'Идеи', icon: LightBulbIcon },
      { to: '/projects', label: 'Проекты', icon: RocketLaunchIcon },
      { to: '/teams', label: 'Команды', icon: UserGroupIcon },
    ],
  },
  {
    label: 'Аккаунт',
    items: [
      { to: '/profile', label: 'Профиль', icon: UserCircleIcon },
      { to: '/settings', label: 'Настройки', icon: Cog6ToothIcon },
    ],
  },
]

const PAGE_META = [
  { prefix: '/dashboard', title: 'Дашборд', hint: 'Обзор активности' },
  { prefix: '/analytics', title: 'Аналитика', hint: 'Метрики и тренды' },
  { prefix: '/ai-generate', title: 'AI-студия', hint: 'Генерация идей' },
  { prefix: '/ideas', title: 'Идеи', hint: 'Банк идей' },
  { prefix: '/projects', title: 'Проекты', hint: 'Реализация идей' },
  { prefix: '/teams', title: 'Команды', hint: 'Совместная работа' },
  { prefix: '/profile', title: 'Профиль', hint: 'Личные данные' },
  { prefix: '/settings', title: 'Настройки', hint: 'Параметры интерфейса' },
  { prefix: '/admin', title: 'Админ-панель', hint: 'Системная статистика' },
]

function getPageMeta(pathname) {
  if (pathname.startsWith('/ideas/')) return { title: 'Идея', hint: 'Карточка идеи' }
  if (pathname.startsWith('/projects/')) return { title: 'Проект', hint: 'Карточка проекта' }
  if (pathname.startsWith('/teams/')) return { title: 'Команда', hint: 'Участники и роли' }
  return PAGE_META.find((item) => pathname.startsWith(item.prefix)) || { title: 'Idea Platform', hint: '' }
}

function navClass({ isActive }) {
  return [
    'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
    isActive
      ? 'bg-gradient-to-r from-brand-600 to-violet-600 text-white shadow-lg shadow-brand-950/40'
      : 'text-slate-400 hover:bg-white/[0.06] hover:text-white',
  ].join(' ')
}

export default function Layout() {
  const { user, logout, isAdmin } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const { success } = useNotification()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    setMobileOpen(false)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location.pathname])

  const handleLogout = async () => {
    await logout()
    success('Вы вышли из системы')
    navigate('/login')
  }

  const sections = NAV_SECTIONS.map((section) => ({
    ...section,
    items:
      section.label === 'Аккаунт' && isAdmin
        ? [...section.items, { to: '/admin', label: 'Админ-панель', icon: ShieldCheckIcon }]
        : section.items,
  }))

  const meta = getPageMeta(location.pathname)
  const initials = (user?.name || '?').slice(0, 1).toUpperCase()

  const sidebar = (
    <div className="flex h-full flex-col bg-[#0b1020] text-white">
      <div className="flex items-center justify-between px-5 pb-3 pt-6">
        <Link to="/dashboard" className="rounded-xl focus-visible:outline-none">
          <Logo inverted />
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Закрыть меню"
        >
          <XMarkIcon className="h-5 w-5" />
        </button>
      </div>

      <nav className="no-scrollbar flex-1 overflow-y-auto px-3 pb-4 pt-3">
        {sections.map((section) => (
          <div key={section.label} className="mb-5">
            <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              {section.label}
            </p>
            <div className="space-y-1">
              {section.items.map(({ to, label, icon: Icon, accent }) => (
                <NavLink key={to} to={to} className={navClass}>
                  <Icon className={`h-[18px] w-[18px] shrink-0 ${accent ? 'text-amber-300' : ''}`} aria-hidden="true" />
                  <span className="flex-1">{label}</span>
                  {accent && (
                    <span className="rounded-full bg-white/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide">
                      AI
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/[0.07] p-3">
        <Link
          to="/profile"
          className="mb-2 flex items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-white/[0.06]"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-violet-500 text-sm font-bold text-white">
            {initials}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-white">{user?.name || 'Гость'}</span>
            <span className="block truncate text-[11px] text-slate-400">{user?.email}</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-400 transition hover:bg-red-500/10 hover:text-red-300"
        >
          <ArrowRightOnRectangleIcon className="h-[18px] w-[18px]" />
          Выйти из аккаунта
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#f6f7fb] text-slate-900 dark:bg-[#070b16] dark:text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Перейти к содержимому
      </a>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-[268px] lg:block">{sidebar}</aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="absolute inset-y-0 left-0 w-[280px] max-w-[85vw] shadow-2xl">{sidebar}</aside>
        </div>
      )}

      <div className="lg:pl-[268px]">
        <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/75 backdrop-blur-xl dark:border-white/[0.06] dark:bg-[#070b16]/80">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="btn btn-ghost btn-icon lg:hidden"
                aria-label="Открыть меню"
              >
                <Bars3Icon className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="truncate font-display text-[15px] font-bold tracking-tight text-slate-900 dark:text-white">
                    {meta.title}
                  </p>
                  <span className="hidden h-1 w-1 rounded-full bg-slate-300 sm:block dark:bg-slate-600" />
                  <span className="hidden truncate text-xs text-slate-500 sm:block dark:text-slate-400">
                    {meta.hint}
                  </span>
                </div>
                <p className="hidden text-[11px] text-slate-400 sm:block dark:text-slate-500">
                  {new Date().toLocaleDateString('ru-RU', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                  })}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <Link to="/ai-generate" className="btn btn-outline btn-sm hidden sm:inline-flex">
                <SparklesIcon className="h-4 w-4" />
                AI-студия
              </Link>
              <button
                type="button"
                onClick={toggleTheme}
                className="btn btn-secondary btn-icon"
                aria-label={isDark ? 'Включить светлую тему' : 'Включить тёмную тему'}
                title={isDark ? 'Светлая тема' : 'Тёмная тема'}
              >
                {isDark ? <SunIcon className="h-[18px] w-[18px]" /> : <MoonIcon className="h-[18px] w-[18px]" />}
              </button>
              <Link
                to="/profile"
                className="ml-1 flex items-center gap-2 rounded-xl border border-slate-200 bg-white py-1.5 pl-1.5 pr-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-violet-600 text-xs font-bold text-white">
                  {initials}
                </span>
                <span className="hidden max-w-[120px] truncate md:block">{user?.name || 'Профиль'}</span>
              </Link>
            </div>
          </div>
        </header>

        <main
          id="main-content"
          className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
        >
          <div key={location.pathname} className="animate-fade-up">
            <Outlet />
          </div>
        </main>

        <footer className="mx-auto flex w-full max-w-[1440px] flex-col items-center justify-between gap-2 px-4 pb-8 pt-2 text-xs text-slate-400 sm:flex-row sm:px-6 lg:px-8 dark:text-slate-500">
          <p>Idea Platform · генерация и анализ проектных идей</p>
          <p className="flex items-center gap-1.5">
            <ClockIcon className="h-3.5 w-3.5" /> AI-модуль: cloud.ru / GigaChat / mock
          </p>
        </footer>
      </div>
    </div>
  )
}
