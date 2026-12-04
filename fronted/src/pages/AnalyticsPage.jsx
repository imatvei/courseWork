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

function MetricCard({ icon: Icon, label, value, hint }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
        <Icon className="h-5 w-5" />
        <span className="text-sm">{label}</span>
      </div>
      <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
      {hint && <p className="mt-1 text-xs text-gray-400">{hint}</p>}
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
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Аналитика</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Показатели вашей активности и платформы</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard icon={LightBulbIcon} label="Идей" value={overview.total_ideas ?? 0} hint={`${(overview.avg_votes_per_idea ?? 0).toFixed?.(1) ?? overview.avg_votes_per_idea ?? 0} голосов в среднем`} />
        <MetricCard icon={ChartBarIcon} label="Проектов" value={overview.total_projects ?? 0} />
        <MetricCard icon={HandThumbUpIcon} label="Голосов" value={overview.total_votes ?? 0} />
        <MetricCard icon={ChatBubbleLeftIcon} label="Комментариев" value={overview.total_comments ?? 0} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="mb-4 flex items-center gap-2">
            <ArrowTrendingUpIcon className="h-5 w-5 text-indigo-500" />
            <h2 className="font-semibold text-gray-900 dark:text-white">Тренды (7 дней)</h2>
          </div>
          {trending.length === 0 ? (
            <p className="py-6 text-center text-sm text-gray-500 dark:text-gray-400">Нет данных за период.</p>
          ) : (
            <ul className="space-y-3">
              {trending.map((item, index) => (
                <li key={item.idea_id} className="flex items-center gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-600 dark:bg-indigo-900/50 dark:text-indigo-300">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-gray-900 dark:text-white">{item.title}</p>
                    <p className="text-xs text-gray-400">
                      {item.votes_count} голосов · {item.comments_count} комментариев · {item.views_count} просмотров
                    </p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${STATUS_COLORS[item.status] || ''}`}>
                    {IDEA_STATUS_LABELS[item.status] || item.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="mb-4 flex items-center gap-2">
            <SparklesIcon className="h-5 w-5 text-purple-500" />
            <h2 className="font-semibold text-gray-900 dark:text-white">Использование AI</h2>
          </div>
          <div className="mb-4 rounded-xl bg-purple-50 p-4 dark:bg-purple-900/20">
            <p className="text-sm text-purple-700 dark:text-purple-300">Всего генераций за 30 дней</p>
            <p className="text-3xl font-bold text-purple-700 dark:text-purple-200">
              {aiUsage.total_generations ?? 0}
            </p>
          </div>
          {Object.keys(providers).length > 0 ? (
            <ul className="space-y-2">
              {Object.entries(providers).map(([provider, count]) => (
                <li key={provider} className="flex items-center justify-between text-sm">
                  <span className="capitalize text-gray-700 dark:text-gray-300">{provider}</span>
                  <span className="font-semibold text-gray-900 dark:text-white">{count}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-500 dark:text-gray-400">Пока не было AI-генераций.</p>
          )}
        </section>
      </div>

      {overview.top_ideas?.length > 0 && (
        <section className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="mb-4 font-semibold text-gray-900 dark:text-white">Ваши лучшие идеи</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="text-left text-xs uppercase text-gray-400">
                <tr>
                  <th className="pb-2 pr-4">Идея</th>
                  <th className="pb-2 pr-4">Статус</th>
                  <th className="pb-2 pr-4">Голоса</th>
                  <th className="pb-2">Дата</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {overview.top_ideas.map((idea) => (
                  <tr key={idea.id ?? idea.title}>
                    <td className="py-2 pr-4 font-medium text-gray-900 dark:text-white">{idea.title}</td>
                    <td className="py-2 pr-4">
                      <span className={`rounded-full px-2 py-0.5 text-xs ${STATUS_COLORS[idea.status] || ''}`}>
                        {IDEA_STATUS_LABELS[idea.status] || idea.status}
                      </span>
                    </td>
                    <td className="py-2 pr-4 text-gray-600 dark:text-gray-300">{idea.votes_count ?? '—'}</td>
                    <td className="py-2 text-gray-500 dark:text-gray-400">{formatDate(idea.created_at)}</td>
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
