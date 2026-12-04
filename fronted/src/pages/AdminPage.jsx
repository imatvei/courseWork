import { useEffect, useState } from 'react'
import {
  ChartBarIcon,
  LightBulbIcon,
  RocketLaunchIcon,
  UserGroupIcon,
  UsersIcon,
} from '@heroicons/react/24/outline'
import { analyticsAPI } from '../services/api'
import { useNotification } from '../contexts/NotificationContext'
import LoadingSpinner from '../components/LoadingSpinner'

function Stat({ icon: Icon, label, value, color }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
      <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${color}`}>
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
      <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
    </div>
  )
}

export default function AdminPage() {
  const { error: notifyError } = useNotification()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    analyticsAPI
      .getPlatformStats()
      .then((res) => {
        if (!cancelled) setData(res)
      })
      .catch((err) => {
        if (!cancelled) notifyError(err.response?.data?.detail || 'Нет доступа к админ-панели')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (loading) return <LoadingSpinner text="Загрузка админ-панели..." />
  if (!data) return <p className="text-gray-500 dark:text-gray-400">Нет данных.</p>

  const totals = data.totals || {}
  const recent = data.last_30_days || {}

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Админ-панель</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Системная статистика платформы</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={UsersIcon} label="Пользователей" value={totals.users ?? 0} color="bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-300" />
        <Stat icon={UserGroupIcon} label="Команд" value={totals.teams ?? 0} color="bg-purple-100 text-purple-600 dark:bg-purple-900/50 dark:text-purple-300" />
        <Stat icon={RocketLaunchIcon} label="Проектов" value={totals.projects ?? 0} color="bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-300" />
        <Stat icon={LightBulbIcon} label="Идей" value={totals.ideas ?? 0} color="bg-indigo-100 text-indigo-600 dark:bg-indigo-900/50 dark:text-indigo-300" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="mb-3 font-semibold text-gray-900 dark:text-white">Последние 30 дней</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-gray-500 dark:text-gray-400">Активные пользователи</dt>
              <dd className="font-semibold text-gray-900 dark:text-white">{recent.active_users ?? 0}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500 dark:text-gray-400">Новые идеи</dt>
              <dd className="font-semibold text-gray-900 dark:text-white">{recent.new_ideas ?? 0}</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="mb-3 flex items-center gap-2 font-semibold text-gray-900 dark:text-white">
            <ChartBarIcon className="h-5 w-5 text-indigo-500" /> Топ команд
          </h2>
          {data.top_teams?.length > 0 ? (
            <ul className="space-y-2">
              {data.top_teams.map((team, index) => (
                <li key={team.team_id} className="flex items-center gap-3 text-sm">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-600 dark:bg-indigo-900/50 dark:text-indigo-300">
                    {index + 1}
                  </span>
                  <span className="flex-1 text-gray-800 dark:text-gray-200">{team.name}</span>
                  <span className="text-gray-500 dark:text-gray-400">{team.ideas_count} идей</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-500 dark:text-gray-400">Нет данных.</p>
          )}
        </section>
      </div>
    </div>
  )
}
