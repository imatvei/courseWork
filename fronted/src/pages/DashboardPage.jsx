import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRightIcon,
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

const STAT_STYLES = {
  brand: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300',
  emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300',
  amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300',
  violet: 'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300',
}

function StatCard({ icon: Icon, label, value, tone = 'brand', hint }) {
  return (
    <div className="card card-interactive p-5">
      <div className="flex items-start justify-between">
        <span className={`icon-tile ${STAT_STYLES[tone]}`}>
          <Icon className="h-5 w-5" />
        </span>
        <span className="badge badge-neutral">всего</span>
      </div>
      <p className="mt-4 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        {value}
      </p>
      <p className="mt-0.5 text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
      {hint && <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">{hint}</p>}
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

  const firstName = (user?.name || 'пользователь').split(' ')[0]
  const trendScore = (item) =>
    (item.votes_count || 0) * 3 + (item.comments_count || 0) * 2 + (item.views_count || 0)
  const maxTrendScore = Math.max(1, ...trending.map(trendScore))

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow mb-1">Обзор</p>
          <h1 className="page-title">Привет, {firstName}!</h1>
          <p className="page-subtitle">Вот что происходит в вашем рабочем пространстве.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/ideas" className="btn btn-secondary">
            <PlusIcon className="h-4 w-4" /> Новая идея
          </Link>
          <Link to="/ai-generate" className="btn btn-primary">
            <SparklesIcon className="h-4 w-4" /> AI-генерация
          </Link>
        </div>
      </div>

      {error && <div className="alert-warning">{error}</div>}

      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-[#0b1020] p-6 text-white shadow-card sm:p-8">
        <div className="pointer-events-none absolute inset-0 bg-hero-mesh" />
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-20" />
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-brand-500/20 blur-3xl" />

        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/70">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Платформа активна
            </span>
            <h2 className="mt-4 font-display text-2xl font-extrabold leading-tight tracking-tight text-balance sm:text-3xl">
              Превратите следующую идею в реальный проект
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300">
              Опишите задачу — AI предложит концепции, преимущества, риски и план реализации.
              Лучшие идеи команда сможет обсудить и запустить в работу.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link to="/ai-generate" className="btn btn-primary">
                <SparklesIcon className="h-4 w-4" /> Сгенерировать идею
              </Link>
              <Link
                to="/ideas"
                className="btn border border-white/15 bg-white/[0.06] text-white hover:bg-white/[0.12]"
              >
                Перейти к идеям <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="w-full max-w-xs shrink-0 rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-semibold text-white/80">
                <SparklesIcon className="h-4 w-4 text-amber-300" /> AI-модуль
              </span>
              <span className="badge bg-emerald-400/15 text-emerald-300">online</span>
            </div>
            <p className="mt-4 font-display text-2xl font-extrabold">cloud.ru</p>
            <p className="mt-1 text-xs text-slate-400">GigaChat · mock fallback включён</p>
            <div className="mt-4 flex items-end gap-1">
              {[38, 62, 48, 74, 56, 88, 70, 96].map((height, index) => (
                <span
                  key={index}
                  className="flex-1 rounded-t bg-gradient-to-t from-brand-500/40 to-brand-300"
                  style={{ height: `${height * 0.42}px` }}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={LightBulbIcon} label="Мои идеи" value={overview?.total_ideas ?? 0} tone="brand" hint="создано и сохранено" />
        <StatCard icon={RocketLaunchIcon} label="Проекты" value={overview?.total_projects ?? 0} tone="emerald" hint="в работе и завершённые" />
        <StatCard icon={HandThumbUpIcon} label="Голоса" value={overview?.total_votes ?? 0} tone="amber" hint="отдано вами" />
        <StatCard icon={ChatBubbleLeftIcon} label="Комментарии" value={overview?.total_comments ?? 0} tone="violet" hint="написано вами" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-white/[0.06]">
            <div>
              <h2 className="section-title">Последние идеи</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Свежие предложения платформы</p>
            </div>
            <Link to="/ideas" className="btn btn-ghost btn-sm">
              Все идеи <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
          {recent.length === 0 ? (
            <div className="empty-state m-4 border-0 bg-transparent py-10">
              <LightBulbIcon className="mb-2 h-9 w-9 text-slate-300 dark:text-slate-600" />
              <p className="text-sm text-slate-500 dark:text-slate-400">Пока нет идей. Создайте первую!</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-white/[0.06]">
              {recent.map((idea) => (
                <li key={idea.id}>
                  <Link
                    to={`/ideas/${idea.id}`}
                    className="group flex items-start justify-between gap-3 px-5 py-3.5 transition hover:bg-slate-50/80 dark:hover:bg-white/[0.03]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900 transition group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-300">
                        {idea.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {formatDate(idea.created_at)} · {idea.votes_count ?? 0} голосов · {idea.comments_count ?? 0} комментариев
                      </p>
                    </div>
                    <span className={`badge shrink-0 ${STATUS_COLORS[idea.status] || 'badge-neutral'}`}>
                      {IDEA_STATUS_LABELS[idea.status] || idea.status}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-white/[0.06]">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
                <ArrowTrendingUpIcon className="h-4 w-4" />
              </span>
              <div>
                <h2 className="section-title">Тренды недели</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">По вовлечённости аудитории</p>
              </div>
            </div>
          </div>
          {trending.length === 0 ? (
            <div className="empty-state m-4 border-0 bg-transparent py-10">
              <ArrowTrendingUpIcon className="mb-2 h-9 w-9 text-slate-300 dark:text-slate-600" />
              <p className="text-sm text-slate-500 dark:text-slate-400">Недостаточно данных для трендов.</p>
            </div>
          ) : (
            <ol className="space-y-1 p-3">
              {trending.map((item, index) => {
                const points = trendScore(item)
                const score = points === 0 ? 0 : Math.max(4, Math.round((points / maxTrendScore) * 100))
                return (
                  <li key={item.idea_id}>
                    <Link
                      to={`/ideas/${item.idea_id}`}
                      className="group flex items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-slate-50 dark:hover:bg-white/[0.03]"
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          index === 0
                            ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-sm'
                            : 'bg-slate-100 text-slate-500 dark:bg-white/[0.07] dark:text-slate-300'
                        }`}
                      >
                        {index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-900 transition group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-300">
                          {item.title}
                        </p>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/[0.07]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-brand-500 to-violet-500"
                            style={{ width: `${score}%` }}
                          />
                        </div>
                      </div>
                      <span className="shrink-0 text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {points} очк.
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ol>
          )}
        </section>
      </div>
    </div>
  )
}
