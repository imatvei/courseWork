import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpIcon,
  ChatBubbleLeftIcon,
  EyeIcon,
  FunnelIcon,
  GlobeAltIcon,
  LightBulbIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  SparklesIcon,
  UserIcon,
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
  const [tab, setTab] = useState('my')
  const [myIdeas, setMyIdeas] = useState([])
  const [allIdeas, setAllIdeas] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)

  const loadIdeas = async () => {
    setLoading(true)
    try {
      const [myData, publicData] = await Promise.all([
        ideasAPI.getMy({ limit: 100 }).catch(() => []),
        ideasAPI.getAll({
          limit: 100,
          ...(category ? { category } : {}),
          ...(search.trim() ? { search: search.trim() } : {}),
        }),
      ])
      const toList = (value) => (Array.isArray(value) ? value : value.items || [])
      const sortNewest = (list) =>
        [...list].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      setMyIdeas(sortNewest(toList(myData)))
      setAllIdeas(sortNewest(toList(publicData)))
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

  const filteredMyIdeas = useMemo(() => {
    const term = search.trim().toLowerCase()
    return myIdeas.filter((idea) => {
      if (category && idea.category !== category) return false
      if (!term) return true
      return (
        idea.title?.toLowerCase().includes(term) ||
        idea.description?.toLowerCase().includes(term)
      )
    })
  }, [myIdeas, category, search])

  const displayedIdeas = tab === 'my' ? filteredMyIdeas : allIdeas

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
      await ideasAPI.create(payload)
      setForm(EMPTY_FORM)
      setShowForm(false)
      setTab('my')
      await loadIdeas()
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
      total: displayedIdeas.length,
      approved: displayedIdeas.filter((i) => i.status === 'approved' || i.status === 'implemented').length,
      votes: displayedIdeas.reduce((sum, i) => sum + (i.votes_count || 0), 0),
    }),
    [displayedIdeas],
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow mb-1">Банк идей</p>
          <h1 className="page-title">Идеи</h1>
          <p className="page-subtitle">
            Мои идеи: {myIdeas.length} · Всего доступно: {allIdeas.length} · {stats.approved} одобрено
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/ai-generate" className="btn btn-secondary">
            <SparklesIcon className="h-4 w-4" /> AI-генерация
          </Link>
          <button type="button" onClick={() => setShowForm((v) => !v)} className="btn btn-primary">
            {showForm ? <XMarkIcon className="h-4 w-4" /> : <PlusIcon className="h-4 w-4" />}
            {showForm ? 'Закрыть' : 'Новая идея'}
          </button>
        </div>
      </div>

      <div className="flex w-fit flex-wrap items-center gap-1 rounded-2xl border border-slate-200 bg-white p-1 dark:border-white/10 dark:bg-white/[0.03]">
        <button
          type="button"
          onClick={() => setTab('my')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            tab === 'my'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-slate-200'
          }`}
        >
          <UserIcon className="h-4 w-4" /> Мои идеи
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] ${
              tab === 'my' ? 'bg-white/20' : 'bg-slate-100 text-slate-500 dark:bg-white/[0.08] dark:text-slate-400'
            }`}
          >
            {myIdeas.length}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setTab('all')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            tab === 'all'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-slate-200'
          }`}
        >
          <GlobeAltIcon className="h-4 w-4" /> Все идеи
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] ${
              tab === 'all' ? 'bg-white/20' : 'bg-slate-100 text-slate-500 dark:bg-white/[0.08] dark:text-slate-400'
            }`}
          >
            {allIdeas.length}
          </span>
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="card card-pad animate-fade-up space-y-5">
          <div className="flex items-start gap-3">
            <span className="icon-tile bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
              <LightBulbIcon className="h-5 w-5" />
            </span>
            <div>
              <h2 className="section-title">Создать идею</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Опишите суть и пользу — команда сможет обсудить и поддержать идею.
              </p>
            </div>
          </div>

          <div>
            <label className="label" htmlFor="idea-title">Название</label>
            <input
              id="idea-title"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="input"
              placeholder="Кратко о идее"
            />
          </div>
          <div>
            <label className="label" htmlFor="idea-description">Описание</label>
            <textarea
              id="idea-description"
              required
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="textarea"
              placeholder="Что предлагаете и зачем это нужно"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="idea-category">Категория</label>
              <select
                id="idea-category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="select"
              >
                {IDEA_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="idea-tags">Теги</label>
              <input
                id="idea-tags"
                value={form.tags}
                onChange={(e) => setForm({ ...form, tags: e.target.value })}
                className="input"
                placeholder="ai, экология"
              />
              <p className="field-hint">Перечислите через запятую</p>
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-white/[0.06]">
            <button type="button" onClick={() => setShowForm(false)} className="btn btn-secondary">
              Отмена
            </button>
            <button type="submit" disabled={saving} className="btn btn-primary">
              {saving ? 'Сохранение...' : 'Создать идею'}
            </button>
          </div>
        </form>
      )}

      <div className="card flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
        <form onSubmit={submitSearch} className="relative flex-1">
          <MagnifyingGlassIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-10"
            placeholder="Поиск идей по названию и описанию..."
            aria-label="Поиск идей"
          />
        </form>
        <div className="flex items-center gap-2">
          <FunnelIcon className="h-4 w-4 text-slate-400" />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="select min-w-[170px]"
            aria-label="Фильтр по категории"
          >
            <option value="">Все категории</option>
            {IDEA_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner text="Загрузка идей..." />
      ) : displayedIdeas.length === 0 ? (
        <div className="empty-state">
          <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/10 dark:text-brand-300">
            <LightBulbIcon className="h-7 w-7" />
          </span>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            {tab === 'my' ? 'У вас пока нет идей' : 'Идей пока нет'}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
            {tab === 'my'
              ? 'Создайте первую идею вручную или сгенерируйте несколько концепций с помощью AI — они появятся здесь.'
              : 'В общем банке пока пусто. Загляните позже или поделитесь своей идеей.'}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={() => setShowForm(true)} className="btn btn-primary">
              <PlusIcon className="h-4 w-4" /> Создать идею
            </button>
            <Link to="/ai-generate" className="btn btn-secondary">
              <SparklesIcon className="h-4 w-4" /> AI-студия
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {displayedIdeas.map((idea) => (
            <article key={idea.id} className="card card-interactive group relative flex flex-col overflow-hidden p-5">
              <span className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-brand-500 via-violet-500 to-fuchsia-500 opacity-0 transition group-hover:opacity-100" />
              <div className="mb-3 flex items-start justify-between gap-2">
                <span className="badge badge-neutral">{categoryLabel(idea.category)}</span>
                <span className={`badge ${STATUS_COLORS[idea.status] || 'badge-neutral'}`}>
                  {IDEA_STATUS_LABELS[idea.status] || idea.status}
                </span>
              </div>
              <Link
                to={`/ideas/${idea.id}`}
                className="line-clamp-2 font-display text-lg font-bold leading-snug tracking-tight text-slate-900 transition hover:text-brand-600 dark:text-white dark:hover:text-brand-300"
              >
                {idea.title}
              </Link>
              <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {idea.description}
              </p>
              {idea.tags?.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {idea.tags.slice(0, 4).map((tag) => (
                    <span key={tag} className="badge badge-brand">#{tag}</span>
                  ))}
                </div>
              )}
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-sm dark:border-white/[0.06]">
                <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                  <button
                    type="button"
                    onClick={() => handleVote(idea.id, 'upvote')}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-medium transition hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-brand-500/10 dark:hover:text-brand-300"
                    title="Голос за"
                  >
                    <ArrowUpIcon className="h-4 w-4" /> {idea.votes_count ?? 0}
                  </button>
                  <span className="inline-flex items-center gap-1 px-2 py-1">
                    <ChatBubbleLeftIcon className="h-4 w-4" /> {idea.comments_count ?? 0}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-1">
                    <EyeIcon className="h-4 w-4" /> {idea.views_count ?? 0}
                  </span>
                </div>
                <span className="text-xs text-slate-400">{formatDate(idea.created_at)}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
