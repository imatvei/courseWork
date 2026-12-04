import {
  CheckCircleIcon,
  Cog6ToothIcon,
  MoonIcon,
  SparklesIcon,
  SunIcon,
  UserCircleIcon,
} from '@heroicons/react/24/outline'
import { useTheme } from '../contexts/ThemeContext'
import { useAuth } from '../contexts/AuthContext'

export default function SettingsPage() {
  const { isDark, toggleTheme } = useTheme()
  const { user } = useAuth()

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <p className="eyebrow mb-1">Параметры</p>
        <h1 className="page-title">Настройки</h1>
        <p className="page-subtitle">Персональные параметры интерфейса и информация об аккаунте.</p>
      </div>

      <section className="card card-pad">
        <div className="flex items-center gap-3">
          <span className="icon-tile bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
            <Cog6ToothIcon className="h-5 w-5" />
          </span>
          <div>
            <h2 className="section-title">Тема оформления</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Текущая тема: {isDark ? 'тёмная' : 'светлая'}
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 dark:border-white/10 dark:bg-white/[0.03]">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-600 shadow-sm dark:bg-white/10 dark:text-slate-200">
              {isDark ? <MoonIcon className="h-5 w-5" /> : <SunIcon className="h-5 w-5" />}
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {isDark ? 'Тёмная тема' : 'Светлая тема'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Переключение сохраняется в браузере
              </p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={isDark}
            onClick={toggleTheme}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
              isDark ? 'bg-brand-600' : 'bg-slate-300'
            }`}
            aria-label="Переключить тему"
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                isDark ? 'translate-x-[22px]' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>
      </section>

      <section className="card card-pad">
        <div className="flex items-center gap-3">
          <span className="icon-tile bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
            <UserCircleIcon className="h-5 w-5" />
          </span>
          <div>
            <h2 className="section-title">Аккаунт</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Основные данные учётной записи</p>
          </div>
        </div>
        <dl className="mt-4 divide-y divide-slate-100 text-sm dark:divide-white/[0.06]">
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-slate-500 dark:text-slate-400">Имя</dt>
            <dd className="font-medium text-slate-900 dark:text-white">{user?.name}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-slate-500 dark:text-slate-400">Email</dt>
            <dd className="truncate font-medium text-slate-900 dark:text-white">{user?.email}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-slate-500 dark:text-slate-400">Роль</dt>
            <dd className="font-medium capitalize text-slate-900 dark:text-white">
              {user?.role === 'admin' ? 'Администратор' : 'Пользователь'}
            </dd>
          </div>
        </dl>
      </section>

      <section className="card card-pad">
        <div className="flex items-center gap-3">
          <span className="icon-tile bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300">
            <SparklesIcon className="h-5 w-5" />
          </span>
          <div>
            <h2 className="section-title">AI-провайдер</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">GigaChat через cloud.ru с офлайн-фолбэком</p>
          </div>
        </div>
        <div className="mt-4 rounded-2xl bg-gradient-to-br from-brand-50 to-violet-50 p-4 dark:from-brand-500/10 dark:to-violet-500/10">
          <p className="flex items-center gap-2 text-sm font-semibold text-brand-800 dark:text-brand-200">
            <CheckCircleIcon className="h-4 w-4" /> Основной провайдер: cloud.ru (GigaChat)
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-brand-700/80 dark:text-brand-200/70">
            Если ключ <code className="rounded bg-white/70 px-1 py-0.5 font-mono text-[11px] dark:bg-white/10">CLOUDRU_API_KEY</code>{' '}
            не задан, автоматически включается офлайн-провайдер{' '}
            <code className="rounded bg-white/70 px-1 py-0.5 font-mono text-[11px] dark:bg-white/10">mock</code>.
            Генерация идей работает без внешних сервисов.
          </p>
        </div>
      </section>
    </div>
  )
}
