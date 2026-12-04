import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarIcon, PlusIcon, RocketLaunchIcon, XMarkIcon } from '@heroicons/react/24/outline'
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

  const inputClass =
    'w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-gray-600 dark:bg-gray-900 dark:text-white'

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Проекты</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Проекты, созданные на основе идей
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          {showForm ? <XMarkIcon className="h-4 w-4" /> : <PlusIcon className="h-4 w-4" />}
          {showForm ? 'Закрыть' : 'Создать проект'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="font-semibold text-gray-900 dark:text-white">Новый проект из идеи</h2>
          {ideas.length === 0 ? (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Нет доступных идей. Сначала создайте идею на странице «Идеи».
            </p>
          ) : (
            <>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Идея</label>
                <select value={form.idea_id} onChange={(e) => selectIdea(e.target.value)} className={inputClass} required>
                  <option value="">Выберите идею...</option>
                  {ideas.map((idea) => (
                    <option key={idea.id} value={idea.id}>{idea.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Название проекта</label>
                <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputClass} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Описание</label>
                <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputClass} />
              </div>
              <div className="flex justify-end">
                <button type="submit" disabled={saving} className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60">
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
        <div className="rounded-2xl border border-dashed border-gray-300 p-12 text-center dark:border-gray-700">
          <RocketLaunchIcon className="mx-auto mb-3 h-10 w-10 text-gray-400" />
          <p className="text-gray-500 dark:text-gray-400">Проектов пока нет. Преобразуйте идею в проект.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <Link
              key={project.id}
              to={`/projects/${project.id}`}
              className="flex flex-col rounded-2xl border border-gray-200 bg-white p-5 transition-shadow hover:shadow-md dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_COLORS[project.status] || ''}`}>
                  {PROJECT_STATUS_LABELS[project.status] || project.status}
                </span>
                <span className="text-xs text-gray-400">#{project.id}</span>
              </div>
              <h2 className="mb-2 line-clamp-2 text-lg font-semibold text-gray-900 dark:text-white">{project.title}</h2>
              <p className="mb-4 line-clamp-3 flex-1 text-sm text-gray-600 dark:text-gray-400">
                {project.description || 'Без описания'}
              </p>
              <div className="mb-2">
                <div className="mb-1 flex justify-between text-xs text-gray-500 dark:text-gray-400">
                  <span>Прогресс</span>
                  <span>{project.progress ?? 0}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                  <div className="h-full rounded-full bg-indigo-500" style={{ width: `${project.progress ?? 0}%` }} />
                </div>
              </div>
              <div className="flex items-center gap-1 text-xs text-gray-400">
                <CalendarIcon className="h-4 w-4" /> {formatDate(project.created_at)}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
