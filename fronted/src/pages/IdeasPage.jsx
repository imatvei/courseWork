import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpIcon,
  ChatBubbleLeftIcon,
  EyeIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  SparklesIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline'
import { ideasAPI } from '../services/api'
import { useNotification } from '../contexts/NotificationContext'
import LoadingSpinner from '../components/LoadingSpinner'
import {
  IDEA_CATEGORIES,
  IDEA_STATUS_LABELS,
  STATUS_COLORS,
  categoryLabel,
  formatDate,
} from '../utils/format'

const EMPTY_FORM = { title: '', description: '', category: 'innovation', tags: '' }

export default function IdeasPage() {
  const { success, error: notifyError } = useNotification()
  const [ideas, setIdeas] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)

  const loadIdeas = async () => {
    setLoading(true)
    try {
      const [data, myData] = await Promise.all([
        ideasAPI.getAll({
          limit: 60,
          ...(category ? { category } : {}),
          ...(search.trim() ? { search: search.trim() } : {}),
        }),
        // The public list hides drafts; merge the user's own ideas so that
        // AI-generated drafts are visible too.
        category || search.trim()
          ? Promise.resolve([])
          : ideasAPI.getMy({ limit: 60 }).catch(() => []),
      ])
      const toList = (value) => (Array.isArray(value) ? value : value.items || [])
      const published = toList(data)
      const merged = new Map(published.map((idea) => [idea.id, idea]))
      for (const idea of toList(myData)) {
        merged.set(idea.id, idea)
      }
      setIdeas(
        [...merged.values()].sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at),
        ),
      )
    } catch (err) {
      notifyError(err.response?.data?.detail || 'Не удалось загрузить идеи')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadIdeas()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category])

  const submitSearch = (event) => {
    event.preventDefault()
    loadIdeas()
  }

  const handleCreate = async (event) => {
    event.preventDefault()
    setSaving(true)
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        tags: form.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      }
      const created = await ideasAPI.create(payload)
      setIdeas((prev) => [created, ...prev])
      setForm(EMPTY_FORM)
      setShowForm(false)
      success('Идея создана')
    } catch (err) {
      const detail = err.response?.data?.detail
      notifyError(Array.isArray(detail) ? detail.map((d) => d.msg).join('; ') : detail || 'Не удалось создать идею')
    } finally {
      setSaving(false)
    }
  }

  const handleVote = async (ideaId, voteType) => {
    try {
      await ideasAPI.vote(ideaId, voteType)
      await loadIdeas()
      success(voteType === 'upvote' ? 'Голос учтён' : 'Голос против учтён')
    } catch (err) {
      notifyError(err.response?.data?.detail || 'Не удалось проголосовать')
    }
  }

  const stats = useMemo(
    () => ({
      total: ideas.length,
      approved: ideas.filter((i) => i.status === 'approved' || i.status === 'implemented').length,
      votes: ideas.reduce((sum, i) => sum + (i.votes_count || 0), 0),
    }),
    [ideas],
  )

  const inputClass =
    'w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-gray-600 dark:bg-gray-900 dark:text-white'

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Идеи</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {stats.total} идей · {stats.approved} одобрено · {stats.votes} голосов
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/ai-generate"
            className="flex items-center gap-2 rounded-lg border border-indigo-200 px-4 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-50 dark:border-indigo-800 dark:text-indigo-300 dark:hover:bg-indigo-950"
          >
            <SparklesIcon className="h-4 w-4" /> AI-генерация
          </Link>
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            {showForm ? <XMarkIcon className="h-4 w-4" /> : <PlusIcon className="h-4 w-4" />}
            {showForm ? 'Закрыть' : 'Новая идея'}
          </button>
        </div>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900"
        >
          <h2 className="font-semibold text-gray-900 dark:text-white">Создать идею</h2>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Название</label>
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputClass} placeholder="Кратко о идее" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Описание</label>
            <textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputClass} placeholder="Что предлагаете и зачем это нужно" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Категория</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputClass}>
                {IDEA_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Теги (через запятую)</label>
              <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} className={inputClass} placeholder="ai, экология" />
            </div>
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60">
              {saving ? 'Сохранение...' : 'Создать'}
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <form onSubmit={submitSearch} className="relative flex-1">
          <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-indigo-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
            placeholder="Поиск идей..."
          />
        </form>
        <div className="flex items-center gap-2">
          <FunnelIcon className="h-5 w-5 text-gray-400" />
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-white">
            <option value="">Все категории</option>
            {IDEA_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner text="Загрузка идей..." />
      ) : ideas.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 p-12 text-center dark:border-gray-700">
          <p className="text-gray-500 dark:text-gray-400">Идей пока нет. Создайте первую или сгенерируйте с помощью AI.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {ideas.map((idea) => (
            <article key={idea.id} className="flex flex-col rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
              <div className="mb-2 flex items-start justify-between gap-2">
                <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                  {categoryLabel(idea.category)}
                </span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_COLORS[idea.status] || ''}`}>
                  {IDEA_STATUS_LABELS[idea.status] || idea.status}
                </span>
              </div>
              <Link to={`/ideas/${idea.id}`} className="mb-2 line-clamp-2 text-lg font-semibold text-gray-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400">
                {idea.title}
              </Link>
              <p className="mb-4 line-clamp-3 flex-1 text-sm text-gray-600 dark:text-gray-400">
                {idea.description}
              </p>
              {idea.tags?.length > 0 && (
                <div className="mb-3 flex flex-wrap gap-1">
                  {idea.tags.map((tag) => (
                    <span key={tag} className="rounded bg-indigo-50 px-2 py-0.5 text-xs text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-300">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
              <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-3 text-sm text-gray-500 dark:border-gray-800 dark:text-gray-400">
                <div className="flex items-center gap-3">
                  <button type="button" onClick={() => handleVote(idea.id, 'upvote')} className="flex items-center gap-1 hover:text-indigo-600" title="Голос за">
                    <ArrowUpIcon className="h-4 w-4" /> {idea.votes_count ?? 0}
                  </button>
                  <span className="flex items-center gap-1"><ChatBubbleLeftIcon className="h-4 w-4" /> {idea.comments_count ?? 0}</span>
                  <span className="flex items-center gap-1"><EyeIcon className="h-4 w-4" /> {idea.views_count ?? 0}</span>
                </div>
                <span className="text-xs">{formatDate(idea.created_at)}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
