import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeftIcon,
  CalendarDaysIcon,
  CheckCircleIcon,
  ClockIcon,
  LightBulbIcon,
  RocketLaunchIcon,
  UserGroupIcon,
  UserIcon,
} from '@heroicons/react/24/outline'
import { projectsAPI } from '../services/api'
import { useNotification } from '../contexts/NotificationContext'
import LoadingSpinner from '../components/LoadingSpinner'
import { PROJECT_STATUS_LABELS, STATUS_COLORS, formatDate } from '../utils/format'

export default function ProjectDetailPage() {
  const { id } = useParams()
  const { error: notifyError } = useNotification()
  const [project, setProject] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      setLoading(true)
      try {
        const data = await projectsAPI.getById(id)
        if (!cancelled) setProject(data)
      } catch (err) {
        if (!cancelled) notifyError(err.response?.data?.detail || 'Не удалось загрузить проект')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [id])

  if (loading) return <LoadingSpinner text="Загрузка проекта..." />
  if (!project) return <p className="text-slate-500 dark:text-slate-400">Проект не найден.</p>

  const milestones = project.milestones || []
  const progress = project.progress ?? 0

  return (
    <div className="space-y-5">
      <Link
        to="/projects"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-300"
      >
        <ArrowLeftIcon className="h-4 w-4" /> Назад к проектам
      </Link>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <section className="card card-pad">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className={`badge ${STATUS_COLORS[project.status] || 'badge-neutral'}`}>
                {PROJECT_STATUS_LABELS[project.status] || project.status}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                <CalendarDaysIcon className="h-3.5 w-3.5" /> Создан {formatDate(project.created_at)}
              </span>
            </div>
            <h1 className="font-display text-2xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              {project.title}
            </h1>
            <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
              {project.description || 'Без описания'}
            </p>

            <div className="mt-6">
              <div className="mb-1.5 flex justify-between text-sm">
                <span className="font-medium text-slate-600 dark:text-slate-300">Готовность проекта</span>
                <span className="font-bold text-slate-900 dark:text-white">{progress}%</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/[0.07]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-brand-500 to-violet-500 transition-all duration-700"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </section>

          <section className="card card-pad">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
                <ClockIcon className="h-4 w-4" />
              </span>
              <div>
                <h2 className="section-title">Этапы проекта</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">Контрольные точки реализации</p>
              </div>
            </div>
            {milestones.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 px-5 py-8 text-center dark:border-white/10">
                <p className="text-sm text-slate-500 dark:text-slate-400">Этапы пока не добавлены.</p>
              </div>
            ) : (
              <ol className="relative space-y-2 before:absolute before:bottom-5 before:left-[15px] before:top-5 before:w-px before:bg-slate-200 dark:before:bg-white/10">
                {milestones.map((m, index) => (
                  <li key={m.id || index} className="relative flex items-center gap-3 rounded-xl p-2 transition hover:bg-slate-50 dark:hover:bg-white/[0.03]">
                    {m.completed ? (
                      <span className="z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
                        <CheckCircleIcon className="h-5 w-5" />
                      </span>
                    ) : (
                      <span className="z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300">
                        <ClockIcon className="h-5 w-5" />
                      </span>
                    )}
                    <span className="flex-1 text-sm font-medium text-slate-800 dark:text-slate-200">{m.title}</span>
                    <span className="text-xs text-slate-400">{formatDate(m.due_date)}</span>
                  </li>
                ))}
              </ol>
            )}
          </section>

          {project.idea && (
            <section className="card card-pad">
              <p className="eyebrow mb-3">Идея-основа</p>
              <Link
                to={`/ideas/${project.idea.id}`}
                className="group flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/60 p-4 transition hover:border-brand-200 hover:bg-brand-50/50 dark:border-white/[0.06] dark:bg-white/[0.03] dark:hover:border-brand-500/30 dark:hover:bg-brand-500/[0.07]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
                  <LightBulbIcon className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="font-display font-bold text-slate-900 group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-300">
                    {project.idea.title}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">
                    {project.idea.description}
                  </p>
                </div>
              </Link>
            </section>
          )}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="card card-pad">
            <p className="eyebrow mb-3">Детали проекта</p>
            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400"><CalendarDaysIcon className="h-4 w-4" /> Начало</dt>
                <dd className="font-medium text-slate-900 dark:text-white">{formatDate(project.start_date)}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400"><CalendarDaysIcon className="h-4 w-4" /> Окончание</dt>
                <dd className="font-medium text-slate-900 dark:text-white">{formatDate(project.end_date)}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400"><UserGroupIcon className="h-4 w-4" /> Команда</dt>
                <dd className="truncate font-medium text-slate-900 dark:text-white">{project.team?.name || 'Не назначена'}</dd>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-white/[0.06]">
                <dt className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400"><UserIcon className="h-4 w-4" /> Владелец</dt>
                <dd className="truncate font-medium text-slate-900 dark:text-white">{project.owner?.name || `#${project.owner_id}`}</dd>
              </div>
            </dl>
          </div>

          <div className="relative overflow-hidden rounded-2xl bg-[#0b1020] p-5 text-white shadow-card">
            <div className="pointer-events-none absolute inset-0 bg-hero-mesh opacity-80" />
            <div className="relative">
              <RocketLaunchIcon className="h-6 w-6 text-brand-300" />
              <p className="mt-3 font-display text-lg font-bold">Держите темп</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                Проект заполнен на {progress}%. Завершайте этапы, чтобы приблизить запуск.
              </p>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-brand-300 to-fuchsia-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
