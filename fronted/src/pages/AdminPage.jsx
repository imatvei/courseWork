import { useEffect, useState } from 'react'
import {
  ChartBarIcon,
  LightBulbIcon,
  RocketLaunchIcon,
  ShieldCheckIcon,
  UserGroupIcon,
  UsersIcon,
} from '@heroicons/react/24/outline'
import { analyticsAPI } from '../services/api'
import { useNotification } from '../contexts/NotificationContext'
import LoadingSpinner from '../components/LoadingSpinner'

const TONES = {
  blue: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300',
  violet: 'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300',
  emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300',
  brand: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300',
}

function Stat({ icon: Icon, label, value, tone = 'brand' }) {
  return (
    <div className="card card-interactive p-5">
      <span className={`icon-tile ${TONES[tone]}`}>
        <Icon className="h-5 w-5" />
      </span>
      <p className="mt-4 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">{value}</p>
      <p className="mt-0.5 text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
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
  if (!data) return <p className="text-slate-500 dark:text-slate-400">Нет данных.</p>

  const totals = data.totals || {}
  const recent = data.last_30_days || {}
  const topTeams = data.top_teams || []

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow mb-1">Управление</p>
          <h1 className="page-title">Админ-панель</h1>
          <p className="page-subtitle">Системная статистика и активность платформы.</p>
        </div>
        <span className="badge badge-brand w-fit">
          <ShieldCheckIcon className="h-3.5 w-3.5" /> Доступ администратора
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={UsersIcon} label="Пользователей" value={totals.users ?? 0} tone="blue" />
        <Stat icon={UserGroupIcon} label="Команд" value={totals.teams ?? 0} tone="violet" />
        <Stat icon={RocketLaunchIcon} label="Проектов" value={totals.projects ?? 0} tone="emerald" />
        <Stat icon={LightBulbIcon} label="Идей" value={totals.ideas ?? 0} tone="brand" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card">
          <div className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-4 dark:border-white/[0.06]">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300">
              <ChartBarIcon className="h-4 w-4" />
            </span>
            <div>
              <h2 className="section-title">Последние 30 дней</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Активность пользователей</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 p-5">
            <div className="rounded-2xl bg-slate-50 p-4 dark:bg-white/[0.03]">
              <p className="text-xs text-slate-500 dark:text-slate-400">Активные пользователи</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-slate-900 dark:text-white">{recent.active_users ?? 0}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4 dark:bg-white/[0.03]">
              <p className="text-xs text-slate-500 dark:text-slate-400">Новые идеи</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-slate-900 dark:text-white">{recent.new_ideas ?? 0}</p>
            </div>
          </div>
        </section>

        <section className="card">
          <div className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-4 dark:border-white/[0.06]">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300">
              <UserGroupIcon className="h-4 w-4" />
            </span>
            <div>
              <h2 className="section-title">Топ команд</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">По количеству идей</p>
            </div>
          </div>
          {topTeams.length > 0 ? (
            <ul className="space-y-1 p-3">
              {topTeams.map((team, index) => (
                <li key={team.team_id} className="flex items-center gap-3 rounded-xl px-2 py-2.5 text-sm transition hover:bg-slate-50 dark:hover:bg-white/[0.03]">
                  <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                    index === 0
                      ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white'
                      : 'bg-slate-100 text-slate-500 dark:bg-white/[0.07] dark:text-slate-300'
                  }`}>
                    {index + 1}
                  </span>
                  <span className="flex-1 truncate font-medium text-slate-800 dark:text-slate-200">{team.name}</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{team.ideas_count} идей</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="empty-state m-4 border-0 bg-transparent py-10">
              <p className="text-sm text-slate-500 dark:text-slate-400">Нет данных.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
