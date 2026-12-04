import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRightIcon,
  CalendarIcon,
  PlusIcon,
  RocketLaunchIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline'
import { ideasAPI, projectsAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { useNotification } from '../contexts/NotificationContext'
import LoadingSpinner from '../components/LoadingSpinner'
import { PROJECT_STATUS_LABELS, STATUS_COLORS, formatDate } from '../utils/format'

const EMPTY = { idea_id: '', title: '', description: '' }

export default function ProjectsPage() {
  const { user } = useAuth()
  const { success, error: notifyError } = useNotification()
  const [projects, setProjects] = useState([])
  const [ideas, setIdeas] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const [projectData, ideaData, myIdeaData] = await Promise.all([
        projectsAPI.getAll({ limit: 60 }),
        ideasAPI.getAll({ limit: 60 }).catch(() => []),
        ideasAPI.getMy({ limit: 60 }).catch(() => []),
      ])
      const projectList = Array.isArray(projectData) ? projectData : projectData.items || []
      setProjects(projectList)

      const toList = (data) => (Array.isArray(data) ? data : data.items || [])
      const merged = new Map()
      for (const idea of [...toList(ideaData), ...toList(myIdeaData)]) {
        merged.set(idea.id, idea)
      }
      // Hide ideas that already have a project.
      const usedIdeaIds = new Set(projectList.map((p) => p.idea_id))
      setIdeas(
        [...merged.values()].filter(
          (idea) => !usedIdeaIds.has(idea.id) && (idea.author_id === user?.id || idea.status === 'approved'),
        ),
      )
    } catch (err) {
      notifyError(err.response?.data?.detail || 'Не удалось загрузить проекты')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const selectIdea = (ideaId) => {
    const idea = ideas.find((i) => String(i.id) === String(ideaId))
    setForm({
      idea_id: ideaId,
      title: idea?.title || '',
      description: idea?.description || '',
    })
  }

  const handleCreate = async (event) => {
    event.preventDefault()
    if (!form.idea_id) {
      notifyError('Выберите идею для проекта')
      return
    }
    setSaving(true)
    try {
      const created = await projectsAPI.create({
        idea_id: Number(form.idea_id),
        title: form.title.trim(),
        description: form.description.trim() || null,
      })
      setProjects((prev) => [created, ...prev])
      setForm(EMPTY)
      setShowForm(false)
      success('Проект создан')
    } catch (err) {
      const detail = err.response?.data?.detail
      notifyError(Array.isArray(detail) ? detail.map((d) => d.msg).join('; ') : detail || 'Не удалось создать проект')
    } finally {
      setSaving(false)
    }
  }

  const stats = useMemo(() => {
    const active = projects.filter((p) => p.status === 'active' || p.status === 'planning').length
    const completed = projects.filter((p) => p.status === 'completed').length
    return { active, completed }
  }, [projects])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow mb-1">Реализация</p>
          <h1 className="page-title">Проекты</h1>
          <p className="page-subtitle">
            {projects.length} проектов · {stats.active} в работе · {stats.completed} завершено
          </p>
        </div>
        <button type="button" onClick={() => setShowForm((v) => !v)} className="btn btn-primary">
          {showForm ? <XMarkIcon className="h-4 w-4" /> : <PlusIcon className="h-4 w-4" />}
          {showForm ? 'Закрыть' : 'Создать проект'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="card card-pad animate-fade-up space-y-5">
          <div className="flex items-start gap-3">
            <span className="icon-tile bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
              <RocketLaunchIcon className="h-5 w-5" />
            </span>
            <div>
              <h2 className="section-title">Новый проект из идеи</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Выберите идею — название и описание подставятся автоматически.
              </p>
            </div>
          </div>

          {ideas.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 px-4 py-6 text-center dark:border-white/10">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Нет доступных идей. Сначала создайте идею на странице «Идеи».
              </p>
              <Link to="/ideas" className="btn btn-secondary btn-sm mt-3">
                Перейти к идеям <ArrowRightIcon className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <>
              <div>
                <label className="label" htmlFor="project-idea">Идея</label>
                <select
                  id="project-idea"
                  value={form.idea_id}
                  onChange={(e) => selectIdea(e.target.value)}
                  className="select"
                  required
                >
                  <option value="">Выберите идею...</option>
                  {ideas.map((idea) => (
                    <option key={idea.id} value={idea.id}>{idea.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="project-title">Название проекта</label>
                <input
                  id="project-title"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="input"
                />
              </div>
              <div>
                <label className="label" htmlFor="project-description">Описание</label>
                <textarea
                  id="project-description"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="textarea"
                />
              </div>
              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-white/[0.06]">
                <button type="button" onClick={() => setShowForm(false)} className="btn btn-secondary">
                  Отмена
                </button>
                <button type="submit" disabled={saving} className="btn btn-primary">
                  {saving ? 'Создание...' : 'Создать проект'}
                </button>
              </div>
            </>
          )}
        </form>
      )}

      {loading ? (
        <LoadingSpinner text="Загрузка проектов..." />
      ) : projects.length === 0 ? (
        <div className="empty-state">
          <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-500 dark:bg-emerald-500/10 dark:text-emerald-300">
            <RocketLaunchIcon className="h-7 w-7" />
          </span>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">Проектов пока нет</h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
            Преобразуйте одобренную идею в проект, чтобы начать планирование и реализацию.
          </p>
          <button type="button" onClick={() => setShowForm(true)} className="btn btn-primary mt-5">
            <PlusIcon className="h-4 w-4" /> Создать проект
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <Link
              key={project.id}
              to={`/projects/${project.id}`}
              className="card card-interactive group flex flex-col p-5"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className={`badge ${STATUS_COLORS[project.status] || 'badge-neutral'}`}>
                  {PROJECT_STATUS_LABELS[project.status] || project.status}
                </span>
                <span className="text-xs font-medium text-slate-400">#{project.id}</span>
              </div>
              <h2 className="line-clamp-2 font-display text-lg font-bold leading-snug tracking-tight text-slate-900 transition group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-300">
                {project.title}
              </h2>
              <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {project.description || 'Без описания'}
              </p>

              <div className="mt-4">
                <div className="mb-1.5 flex justify-between text-xs">
                  <span className="font-medium text-slate-500 dark:text-slate-400">Прогресс</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">{project.progress ?? 0}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-white/[0.07]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brand-500 to-violet-500 transition-all duration-500"
                    style={{ width: `${project.progress ?? 0}%` }}
                  />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-400 dark:border-white/[0.06]">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarIcon className="h-4 w-4" /> {formatDate(project.created_at)}
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-brand-600 dark:text-brand-300">
                  Открыть <ArrowRightIcon className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
