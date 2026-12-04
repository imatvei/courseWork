import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeftIcon,
  ArrowUpIcon,
  ChatBubbleLeftIcon,
  ClockIcon,
  EyeIcon,
  ExclamationTriangleIcon,
  ListBulletIcon,
  PaperAirplaneIcon,
  SparklesIcon,
  UserIcon,
} from '@heroicons/react/24/outline'
import { ideasAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { useNotification } from '../contexts/NotificationContext'
import LoadingSpinner from '../components/LoadingSpinner'
import {
  IDEA_STATUS_LABELS,
  STATUS_COLORS,
  categoryLabel,
  formatDateTime,
} from '../utils/format'

export default function IdeaDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const { success, error: notifyError } = useNotification()
  const [idea, setIdea] = useState(null)
  const [comments, setComments] = useState([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const [ideaData, commentData] = await Promise.all([
        ideasAPI.getById(id),
        ideasAPI.getComments(id).catch(() => []),
      ])
      setIdea(ideaData)
      setComments(Array.isArray(commentData) ? commentData : [])
    } catch (err) {
      notifyError(err.response?.data?.detail || 'Не удалось загрузить идею')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const handleVote = async (voteType) => {
    try {
      await ideasAPI.vote(id, voteType)
      await load()
      success('Голос учтён')
    } catch (err) {
      notifyError(err.response?.data?.detail || 'Не удалось проголосовать')
    }
  }

  const handleComment = async (event) => {
    event.preventDefault()
    if (!text.trim()) return
    setSending(true)
    try {
      await ideasAPI.addComment(id, { text: text.trim() })
      setText('')
      const commentData = await ideasAPI.getComments(id)
      setComments(Array.isArray(commentData) ? commentData : [])
      setIdea((prev) => (prev ? { ...prev, comments_count: (prev.comments_count || 0) + 1 } : prev))
      success('Комментарий добавлен')
    } catch (err) {
      notifyError(err.response?.data?.detail || 'Не удалось добавить комментарий')
    } finally {
      setSending(false)
    }
  }

  if (loading) return <LoadingSpinner text="Загрузка идеи..." />
  if (!idea) return <p className="text-slate-500 dark:text-slate-400">Идея не найдена.</p>

  const analysis = idea.ai_analysis
  const authorName = idea.author?.name || `Автор #${idea.author_id}`
  const authorInitial = authorName.slice(0, 1).toUpperCase()
  const myInitial = (user?.name || '?').slice(0, 1).toUpperCase()

  return (
    <div className="space-y-5">
      <Link
        to="/ideas"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-300"
      >
        <ArrowLeftIcon className="h-4 w-4" /> Назад к идеям
      </Link>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <article className="card card-pad">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="badge badge-neutral">{categoryLabel(idea.category)}</span>
              <span className={`badge ${STATUS_COLORS[idea.status] || 'badge-neutral'}`}>
                {IDEA_STATUS_LABELS[idea.status] || idea.status}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                <ClockIcon className="h-3.5 w-3.5" /> {formatDateTime(idea.created_at)}
              </span>
            </div>

            <h1 className="font-display text-2xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              {idea.title}
            </h1>
            <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
              {idea.description}
            </p>

            {idea.tags?.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-1.5">
                {idea.tags.map((tag) => (
                  <span key={tag} className="badge badge-brand">#{tag}</span>
                ))}
              </div>
            )}

            {analysis && (
              <div className="mt-6 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="eyebrow">AI-анализ идеи</span>
                  {analysis.provider && (
                    <span className="badge badge-brand">{analysis.provider}</span>
                  )}
                  {analysis.model && (
                    <span className="badge badge-neutral">{analysis.model}</span>
                  )}
                </div>

                {(analysis.advantages?.length > 0 || analysis.risks?.length > 0) && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {analysis.advantages?.length > 0 && (
                      <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 dark:border-emerald-500/15 dark:bg-emerald-500/[0.07]">
                        <h3 className="mb-2 flex items-center gap-1.5 text-sm font-bold text-emerald-700 dark:text-emerald-300">
                          <SparklesIcon className="h-4 w-4" /> Плюсы
                        </h3>
                        <ul className="space-y-1.5 text-sm leading-relaxed text-emerald-800/90 dark:text-emerald-200/80">
                          {analysis.advantages.map((a) => (
                            <li key={a} className="flex gap-2">
                              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-emerald-500" />
                              {a}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {analysis.risks?.length > 0 && (
                      <div className="rounded-2xl border border-amber-100 bg-amber-50/60 p-4 dark:border-amber-500/15 dark:bg-amber-500/[0.07]">
                        <h3 className="mb-2 flex items-center gap-1.5 text-sm font-bold text-amber-700 dark:text-amber-300">
                          <ExclamationTriangleIcon className="h-4 w-4" /> Минусы и риски
                        </h3>
                        <ul className="space-y-1.5 text-sm leading-relaxed text-amber-800/90 dark:text-amber-200/80">
                          {analysis.risks.map((r) => (
                            <li key={r} className="flex gap-2">
                              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-500" />
                              {r}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {analysis.implementation_steps?.length > 0 && (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                    <h3 className="mb-3 flex items-center gap-1.5 text-sm font-bold text-slate-700 dark:text-slate-200">
                      <ListBulletIcon className="h-4 w-4" /> Шаги реализации
                    </h3>
                    <ol className="space-y-2.5">
                      {analysis.implementation_steps.map((step, index) => (
                        <li
                          key={`${index}-${step}`}
                          className="flex gap-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300"
                        >
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                            {index + 1}
                          </span>
                          <span className="pt-0.5">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4 dark:border-white/[0.06]">
              <button
                type="button"
                onClick={() => handleVote('upvote')}
                className="btn btn-primary btn-sm"
              >
                <ArrowUpIcon className="h-4 w-4" /> Поддержать · {idea.votes_count ?? 0}
              </button>
              <span className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                <ChatBubbleLeftIcon className="h-4 w-4" /> {idea.comments_count ?? 0} комментариев
              </span>
              <span className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                <EyeIcon className="h-4 w-4" /> {idea.views_count ?? 0} просмотров
              </span>
            </div>
          </article>

          <section className="card card-pad">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="section-title">Комментарии</h2>
              <span className="badge badge-neutral">{comments.length}</span>
            </div>

            <form onSubmit={handleComment} className="mb-6 flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-violet-600 text-xs font-bold text-white">
                {myInitial}
              </span>
              <div className="flex flex-1 flex-col gap-2 sm:flex-row">
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="input flex-1"
                  placeholder="Оставьте комментарий..."
                  maxLength={2000}
                  aria-label="Текст комментария"
                />
                <button
                  type="submit"
                  disabled={sending || !text.trim()}
                  className="btn btn-primary shrink-0"
                >
                  <PaperAirplaneIcon className="h-4 w-4" /> Отправить
                </button>
              </div>
            </form>

            {comments.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 px-5 py-8 text-center dark:border-white/10">
                <ChatBubbleLeftIcon className="mx-auto mb-2 h-8 w-8 text-slate-300 dark:text-slate-600" />
                <p className="text-sm text-slate-500 dark:text-slate-400">Комментариев пока нет. Начните обсуждение.</p>
              </div>
            ) : (
              <ul className="space-y-4">
                {comments.map((comment) => {
                  const name = comment.user?.name || (comment.user_id === user?.id ? 'Вы' : `Пользователь #${comment.user_id}`)
                  return (
                    <li key={comment.id} className="flex gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600 dark:bg-white/[0.08] dark:text-slate-300">
                        {name.slice(0, 1).toUpperCase()}
                      </span>
                      <div className="min-w-0 flex-1 rounded-2xl rounded-tl-sm bg-slate-50 px-4 py-3 dark:bg-white/[0.04]">
                        <div className="mb-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <span className="text-sm font-semibold text-slate-900 dark:text-white">{name}</span>
                          <span className="text-[11px] text-slate-400">{formatDateTime(comment.created_at)}</span>
                        </div>
                        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">{comment.text}</p>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="card card-pad">
            <p className="eyebrow mb-3">Автор идеи</p>
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-violet-600 text-sm font-bold text-white">
                {authorInitial}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{authorName}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {idea.author?.role === 'admin' ? 'Администратор' : 'Участник платформы'}
                </p>
              </div>
            </div>
            <dl className="mt-4 space-y-2.5 border-t border-slate-100 pt-4 text-sm dark:border-white/[0.06]">
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400"><UserIcon className="h-4 w-4" /> Автор</dt>
                <dd className="truncate font-medium text-slate-900 dark:text-white">#{idea.author_id}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400"><ClockIcon className="h-4 w-4" /> Создана</dt>
                <dd className="font-medium text-slate-900 dark:text-white">{formatDateTime(idea.created_at)}</dd>
              </div>
            </dl>
          </div>

          <div className="card card-pad">
            <p className="eyebrow mb-3">Вовлечённость</p>
            <div className="grid grid-cols-3 gap-2 text-center">
              {[
                { label: 'Голоса', value: idea.votes_count ?? 0 },
                { label: 'Комм.', value: idea.comments_count ?? 0 },
                { label: 'Просм.', value: idea.views_count ?? 0 },
              ].map((metric) => (
                <div key={metric.label} className="rounded-xl bg-slate-50 px-2 py-3 dark:bg-white/[0.04]">
                  <p className="font-display text-xl font-extrabold text-slate-900 dark:text-white">{metric.value}</p>
                  <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">{metric.label}</p>
                </div>
              ))}
            </div>
            <Link to="/ai-generate" className="btn btn-outline mt-4 w-full">
              <SparklesIcon className="h-4 w-4" /> Развить идею с AI
            </Link>
          </div>
        </aside>
      </div>
    </div>
  )
}
