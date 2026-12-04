import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeftIcon, CheckCircleIcon, ClockIcon } from '@heroicons/react/24/outline'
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
  if (!project) return <p className="text-gray-500 dark:text-gray-400">Проект не найден.</p>

  const milestones = project.milestones || []

  return (
    <div className="space-y-6">
      <Link to="/projects" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-indigo-600 dark:text-gray-400">
        <ArrowLeftIcon className="h-4 w-4" /> Назад к проектам
      </Link>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_COLORS[project.status] || ''}`}>
            {PROJECT_STATUS_LABELS[project.status] || project.status}
          </span>
          <span className="text-xs text-gray-400">Создан {formatDate(project.created_at)}</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{project.title}</h1>
        <p className="mt-3 whitespace-pre-line text-gray-700 dark:text-gray-300">
          {project.description || 'Без описания'}
        </p>

        <div className="mt-6">
          <div className="mb-1 flex justify-between text-sm text-gray-600 dark:text-gray-300">
            <span>Прогресс</span>
            <span>{project.progress ?? 0}%</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
            <div className="h-full rounded-full bg-indigo-500" style={{ width: `${project.progress ?? 0}%` }} />
          </div>
        </div>

        <dl className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-800/60">
            <dt className="text-xs text-gray-500 dark:text-gray-400">Начало</dt>
            <dd className="font-medium text-gray-900 dark:text-white">{formatDate(project.start_date)}</dd>
          </div>
          <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-800/60">
            <dt className="text-xs text-gray-500 dark:text-gray-400">Окончание</dt>
            <dd className="font-medium text-gray-900 dark:text-white">{formatDate(project.end_date)}</dd>
          </div>
          <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-800/60">
            <dt className="text-xs text-gray-500 dark:text-gray-400">Команда</dt>
            <dd className="font-medium text-gray-900 dark:text-white">{project.team?.name || 'Не назначена'}</dd>
          </div>
        </dl>
      </div>

      {project.idea && (
        <section className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="mb-2 font-semibold text-gray-900 dark:text-white">Идея-основа</h2>
          <Link to={`/ideas/${project.idea.id}`} className="text-indigo-600 hover:underline dark:text-indigo-400">
            {project.idea.title}
          </Link>
        </section>
      )}

      <section className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
        <h2 className="mb-4 font-semibold text-gray-900 dark:text-white">Этапы</h2>
        {milestones.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">Этапы пока не добавлены.</p>
        ) : (
          <ul className="space-y-2">
            {milestones.map((m, index) => (
              <li key={m.id || index} className="flex items-center gap-3 rounded-xl bg-gray-50 p-3 dark:bg-gray-800/60">
                {m.completed ? (
                  <CheckCircleIcon className="h-5 w-5 text-emerald-500" />
                ) : (
                  <ClockIcon className="h-5 w-5 text-amber-500" />
                )}
                <span className="flex-1 text-sm text-gray-800 dark:text-gray-200">{m.title}</span>
                <span className="text-xs text-gray-400">{formatDate(m.due_date)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
