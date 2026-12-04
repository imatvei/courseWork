import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowTrendingUpIcon,
  ChatBubbleLeftIcon,
  HandThumbUpIcon,
  LightBulbIcon,
  PlusIcon,
  RocketLaunchIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline'
import { analyticsAPI, ideasAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import LoadingSpinner from '../components/LoadingSpinner'
import { IDEA_STATUS_LABELS, STATUS_COLORS, formatDate } from '../utils/format'

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
          <p className="mt-1 text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
        </div>
        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${color}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [overview, setOverview] = useState(null)
  const [trending, setTrending] = useState([])
  const [recent, setRecent] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      setLoading(true)
      setError('')
      try {
        const [dash, ideas] = await Promise.all([
          analyticsAPI.getDashboard(),
          ideasAPI.getAll({ limit: 5 }),
        ])
        if (cancelled) return
        setOverview(dash.user)
        setTrending(dash.trending_ideas || [])
        setRecent(Array.isArray(ideas) ? ideas : ideas.items || [])
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.detail || 'Не удалось загрузить статистику')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  if (loading) return <LoadingSpinner text="Загрузка дашборда..." />

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Привет, {user?.name || 'пользователь'}! 👋
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Обзор вашей активности на платформе
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/ideas"
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <PlusIcon className="h-4 w-4" /> Новая идея
          </Link>
          <Link
            to="/ai-generate"
            className="flex items-center gap-2 rounded-lg border border-indigo-200 px-4 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-50 dark:border-indigo-800 dark:text-indigo-300 dark:hover:bg-indigo-950"
          >
            <SparklesIcon className="h-4 w-4" /> AI-генерация
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-900/30 dark:text-amber-200">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={LightBulbIcon} label="Мои идеи" value={overview?.total_ideas ?? 0} color="bg-indigo-100 text-indigo-600 dark:bg-indigo-900/50 dark:text-indigo-300" />
        <StatCard icon={RocketLaunchIcon} label="Проекты" value={overview?.total_projects ?? 0} color="bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-300" />
        <StatCard icon={HandThumbUpIcon} label="Голоса" value={overview?.total_votes ?? 0} color="bg-amber-100 text-amber-600 dark:bg-amber-900/50 dark:text-amber-300" />
        <StatCard icon={ChatBubbleLeftIcon} label="Комментарии" value={overview?.total_comments ?? 0} color="bg-purple-100 text-purple-600 dark:bg-purple-900/50 dark:text-purple-300" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900 dark:text-white">Последние идеи</h2>
            <Link to="/ideas" className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400">
              Все идеи
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
              Пока нет идей. Создайте первую!
            </p>
          ) : (
            <ul className="divide-y divide-gray-100 dark:divide-gray-800">
              {recent.map((idea) => (
                <li key={idea.id} className="py-3">
                  <Link to={`/ideas/${idea.id}`} className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-gray-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400">
                        {idea.title}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {formatDate(idea.created_at)} · {idea.votes_count} голосов
                      </p>
                    </div>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${STATUS_COLORS[idea.status] || ''}`}>
                      {IDEA_STATUS_LABELS[idea.status] || idea.status}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="mb-4 flex items-center gap-2">
            <ArrowTrendingUpIcon className="h-5 w-5 text-indigo-500" />
            <h2 className="font-semibold text-gray-900 dark:text-white">Тренды недели</h2>
          </div>
          {trending.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
              Недостаточно данных для трендов.
            </p>
          ) : (
            <ol className="space-y-3">
              {trending.map((item, index) => (
                <li key={item.idea_id} className="flex items-center gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-600 dark:bg-indigo-900/50 dark:text-indigo-300">
                    {index + 1}
                  </span>
                  <Link to={`/ideas/${item.idea_id}`} className="min-w-0 flex-1 truncate text-sm font-medium text-gray-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400">
                    {item.title}
                  </Link>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {item.engagement_score} очк.
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  )
}
