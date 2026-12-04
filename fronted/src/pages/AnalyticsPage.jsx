import { useEffect, useState } from 'react'
import {
  ArrowTrendingUpIcon,
  ChartBarIcon,
  ChatBubbleLeftIcon,
  HandThumbUpIcon,
  LightBulbIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline'
import { analyticsAPI } from '../services/api'
import { useNotification } from '../contexts/NotificationContext'
import LoadingSpinner from '../components/LoadingSpinner'
import { IDEA_STATUS_LABELS, STATUS_COLORS, formatDate } from '../utils/format'

const CARD_TONES = {
  brand: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300',
  emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300',
  amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300',
  violet: 'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300',
}

function MetricCard({ icon: Icon, label, value, hint, tone = 'brand' }) {
  return (
    <div className="card card-interactive p-5">
      <div className="flex items-center justify-between">
        <span className={`icon-tile ${CARD_TONES[tone]}`}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <p className="mt-4 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">{value}</p>
      <p className="mt-0.5 text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
      {hint && <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">{hint}</p>}
    </div>
  )
}

export default function AnalyticsPage() {
  const { error: notifyError } = useNotification()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      setLoading(true)
      try {
        const dash = await analyticsAPI.getDashboard()
        if (!cancelled) setData(dash)
      } catch (err) {
        if (!cancelled) notifyError(err.response?.data?.detail || 'Не удалось загрузить аналитику')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  if (loading) return <LoadingSpinner text="Загрузка аналитики..." />

  const overview = data?.user || {}
  const trending = data?.trending_ideas || []
  const aiUsage = data?.ai_usage || {}
  const providers = aiUsage.provider_breakdown || {}

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow mb-1">Метрики</p>
          <h1 className="page-title">Аналитика</h1>
          <p className="page-subtitle">Показатели вашей активности и платформы в реальном времени.</p>
        </div>
        <span className="badge badge-neutral w-fit">Период: 7 дней</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          icon={LightBulbIcon}
          label="Идей"
          value={overview.total_ideas ?? 0}
          hint="создано вами"
          tone="brand"
        />
        <MetricCard icon={ChartBarIcon} label="Проектов" value={overview.total_projects ?? 0} hint="создано на базе идей" tone="emerald" />
        <MetricCard icon={HandThumbUpIcon} label="Ваших голосов" value={overview.total_votes ?? 0} hint="отдано вами" tone="amber" />
        <MetricCard icon={ChatBubbleLeftIcon} label="Ваших комментариев" value={overview.total_comments ?? 0} hint="написано вами" tone="violet" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card">
          <div className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-4 dark:border-white/[0.06]">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
              <ArrowTrendingUpIcon className="h-4 w-4" />
            </span>
            <div>
              <h2 className="section-title">Тренды (7 дней)</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Идеи с наибольшей вовлечённостью</p>
            </div>
          </div>
          {trending.length === 0 ? (
            <div className="empty-state m-4 border-0 bg-transparent py-10">
              <p className="text-sm text-slate-500 dark:text-slate-400">Нет данных за период.</p>
            </div>
          ) : (
            <ul className="space-y-1 p-3">
              {trending.map((item, index) => (
                <li key={item.idea_id} className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-slate-50 dark:hover:bg-white/[0.03]">
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    index === 0
                      ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white'
                      : 'bg-slate-100 text-slate-500 dark:bg-white/[0.07] dark:text-slate-300'
                  }`}>
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{item.title}</p>
                    <p className="text-xs text-slate-400">
                      {item.votes_count} голосов · {item.comments_count} комментариев · {item.views_count} просмотров
                    </p>
                  </div>
                  <span className={`badge shrink-0 ${STATUS_COLORS[item.status] || 'badge-neutral'}`}>
                    {IDEA_STATUS_LABELS[item.status] || item.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <div className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-4 dark:border-white/[0.06]">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300">
              <SparklesIcon className="h-4 w-4" />
            </span>
            <div>
              <h2 className="section-title">Использование AI</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Генерации за последние 30 дней</p>
            </div>
          </div>
          <div className="p-5">
            <div className="rounded-2xl bg-gradient-to-br from-brand-600 to-violet-600 p-5 text-white shadow-md shadow-brand-600/20">
              <p className="text-xs font-medium uppercase tracking-wide text-white/70">Всего генераций</p>
              <p className="mt-1 font-display text-4xl font-extrabold">{aiUsage.total_generations ?? 0}</p>
              <p className="mt-1 text-xs text-white/70">cloud.ru (GigaChat) + офлайн-провайдер mock</p>
            </div>
            {Object.keys(providers).length > 0 ? (
              <ul className="mt-4 space-y-2.5">
                {Object.entries(providers).map(([provider, count]) => (
                  <li key={provider} className="flex items-center justify-between text-sm">
                    <span className="capitalize text-slate-600 dark:text-slate-300">{provider}</span>
                    <span className="font-semibold text-slate-900 dark:text-white">{count}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">Пока не было AI-генераций.</p>
            )}
          </div>
        </section>
      </div>

      {overview.top_ideas?.length > 0 && (
        <section className="card overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-4 dark:border-white/[0.06]">
            <h2 className="section-title">Ваши лучшие идеи</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Наиболее поддерживаемые предложения</p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-[11px] uppercase tracking-wide text-slate-400 dark:border-white/[0.06]">
                  <th className="px-5 py-3 font-semibold">Идея</th>
                  <th className="px-5 py-3 font-semibold">Статус</th>
                  <th className="px-5 py-3 font-semibold">Голоса</th>
                  <th className="px-5 py-3 font-semibold">Дата</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                {overview.top_ideas.map((idea) => (
                  <tr key={idea.id ?? idea.title} className="transition hover:bg-slate-50/70 dark:hover:bg-white/[0.02]">
                    <td className="px-5 py-3 font-medium text-slate-900 dark:text-white">{idea.title}</td>
                    <td className="px-5 py-3">
                      <span className={`badge ${STATUS_COLORS[idea.status] || 'badge-neutral'}`}>
                        {IDEA_STATUS_LABELS[idea.status] || idea.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-600 dark:text-slate-300">{idea.votes_count ?? '—'}</td>
                    <td className="px-5 py-3 text-slate-500 dark:text-slate-400">{formatDate(idea.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  )
}
