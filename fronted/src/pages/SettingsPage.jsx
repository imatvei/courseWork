import { MoonIcon, SunIcon } from '@heroicons/react/24/outline'
import { useTheme } from '../contexts/ThemeContext'
import { useAuth } from '../contexts/AuthContext'

export default function SettingsPage() {
  const { isDark, toggleTheme } = useTheme()
  const { user } = useAuth()

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Настройки</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Персональные параметры интерфейса</p>
      </div>

      <section className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-white">Тема оформления</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Текущая тема: {isDark ? 'тёмная' : 'светлая'}
            </p>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            {isDark ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
            Переключить
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
        <h2 className="mb-3 font-semibold text-gray-900 dark:text-white">Аккаунт</h2>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-gray-500 dark:text-gray-400">Имя</dt>
            <dd className="font-medium text-gray-900 dark:text-white">{user?.name}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500 dark:text-gray-400">Email</dt>
            <dd className="font-medium text-gray-900 dark:text-white">{user?.email}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500 dark:text-gray-400">Роль</dt>
            <dd className="font-medium text-gray-900 dark:text-white">{user?.role}</dd>
          </div>
        </dl>
      </section>

      <section className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
        <h2 className="mb-2 font-semibold text-gray-900 dark:text-white">Об AI-провайдере</h2>
        <p className="text-sm text-gray-600 dark:text-gray-300">
          Платформа использует Sber GigaChat. Если ключи не настроены, автоматически
          включается офлайн-провайдер <code className="rounded bg-gray-100 px-1 dark:bg-gray-800">mock</code>,
          поэтому генерация идей работает без внешних сервисов.
        </p>
      </section>
    </div>
  )
}
