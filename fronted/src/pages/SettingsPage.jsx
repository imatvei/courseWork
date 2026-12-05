import {
  CheckCircleIcon,
  Cog6ToothIcon,
  SparklesIcon,
  SwatchIcon,
  UserCircleIcon,
} from '@heroicons/react/24/outline'
import { ACCENTS, THEMES, useTheme } from '../contexts/ThemeContext'
import { useAuth } from '../contexts/AuthContext'

export default function SettingsPage() {
  const { theme, accent, themeMeta, accentMeta, setTheme, setAccent } = useTheme()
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
            <SwatchIcon className="h-5 w-5" />
          </span>
          <div>
            <h2 className="section-title">Тема оформления</h2>
            <p className="text-sm text-fg-muted">
              {themeMeta.label}
              {accent === 'auto' ? ' · акцент из темы' : ` · акцент ${accentMeta.label}`}
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          {THEMES.map((item) => {
            const active = theme === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTheme(item.id)}
                aria-pressed={active}
                className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition ${
                  active
                    ? 'border-brand-300 bg-brand-50/60 dark:border-brand-500/40 dark:bg-brand-500/10'
                    : 'border-line bg-surface hover:bg-surface-2'
                }`}
              >
                <span
                  className="h-10 w-10 shrink-0 rounded-xl border border-line shadow-sm"
                  style={{
                    background: `linear-gradient(135deg, ${item.swatch[0]}, ${item.swatch[1]})`,
                  }}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-fg">
                    {item.label}
                  </span>
                  <span className="block text-xs text-fg-muted">
                    {item.mode === 'dark' ? 'Тёмная тема' : 'Светлая тема'}
                  </span>
                </span>
                {active && (
                  <CheckCircleIcon className="h-5 w-5 shrink-0 text-brand-600" />
                )}
              </button>
            )
          })}
        </div>

        <p className="eyebrow mb-2 mt-6">Акцент</p>
        <div className="flex flex-wrap gap-2">
          {ACCENTS.map((item) => {
            const active = accent === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setAccent(item.id)}
                aria-pressed={active}
                className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'border-brand-300 bg-brand-50 text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-200'
                    : 'border-line text-fg-muted hover:bg-surface-2 hover:text-fg'
                }`}
              >
                {item.id === 'auto' ? (
                  <span className="h-3.5 w-3.5 rounded-full border border-dashed border-current" />
                ) : (
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-black/10"
                    style={{ backgroundColor: item.swatch }}
                  />
                )}
                {item.label}
              </button>
            )
          })}
        </div>
        <p className="field-hint">
          «Авто» использует акцент выбранной темы. Настройка сохраняется в браузере.
        </p>
      </section>

      <section className="card card-pad">
        <div className="flex items-center gap-3">
          <span className="icon-tile bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
            <UserCircleIcon className="h-5 w-5" />
          </span>
          <div>
            <h2 className="section-title">Аккаунт</h2>
            <p className="text-sm text-fg-muted">Основные данные учётной записи</p>
          </div>
        </div>
        <dl className="mt-4 divide-y divide-line-soft text-sm">
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-fg-muted">Имя</dt>
            <dd className="font-medium text-fg">{user?.name}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-fg-muted">Email</dt>
            <dd className="truncate font-medium text-fg">{user?.email}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-fg-muted">Роль</dt>
            <dd className="font-medium capitalize text-fg">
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
            <p className="text-sm text-fg-muted">GigaChat через cloud.ru с офлайн-фолбэком</p>
          </div>
        </div>
        <div className="mt-4 rounded-2xl bg-gradient-to-br from-brand-50 to-violet-50 p-4 dark:from-brand-500/10 dark:to-violet-500/10">
          <p className="flex items-center gap-2 text-sm font-semibold text-brand-800 dark:text-brand-200">
            <CheckCircleIcon className="h-4 w-4" /> Основной провайдер: cloud.ru (GigaChat)
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-brand-700/80 dark:text-brand-200/70">
            Если ключ <code className="rounded bg-surface/70 px-1 py-0.5 font-mono text-[11px]">CLOUDRU_API_KEY</code>{' '}
            не задан, автоматически включается офлайн-провайдер{' '}
            <code className="rounded bg-surface/70 px-1 py-0.5 font-mono text-[11px]">mock</code>.
            Генерация идей работает без внешних сервисов.
          </p>
        </div>
      </section>
    </div>
  )
}
