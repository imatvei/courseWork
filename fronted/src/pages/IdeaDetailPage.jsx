import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeftIcon,
  ArrowPathIcon,
  ArrowTopRightOnSquareIcon,
  ArrowUpIcon,
  ChartBarIcon,
  ChatBubbleLeftIcon,
  CheckCircleIcon,
  CheckIcon,
  ClipboardDocumentIcon,
  ClockIcon,
  EyeIcon,
  ExclamationTriangleIcon,
  ListBulletIcon,
  PaperAirplaneIcon,
  RocketLaunchIcon,
  ShieldExclamationIcon,
  SparklesIcon,
  UserGroupIcon,
  UserIcon,
} from '@heroicons/react/24/outline'
import { aiAPI, ideasAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { useNotification } from '../contexts/NotificationContext'
import LoadingSpinner from '../components/LoadingSpinner'
import {
  IDEA_STATUS_LABELS,
  STATUS_COLORS,
  categoryLabel,
  formatDateTime,
} from '../utils/format'

const VERDICT_STYLES = {
  go: {
    label: 'GO · запускать',
    className:
      'border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300',
  },
  pivot: {
    label: 'PIVOT · доработать',
    className:
      'border border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300',
  },
  stop: {
    label: 'STOP · остановить',
    className:
      'border border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300',
  },
}

const INTEREST_LABELS = {
  yes: 'Готовы попробовать',
  maybe: 'Возможно',
  no: 'Не актуально',
}

const INTEREST_COLORS = {
  yes: 'bg-emerald-500',
  maybe: 'bg-amber-400',
  no: 'bg-slate-400',
}

export default function IdeaDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const { success, error: notifyError } = useNotification()
  const [idea, setIdea] = useState(null)
  const [comments, setComments] = useState([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [review, setReview] = useState(null)
  const [reviewLoading, setReviewLoading] = useState(false)
  const [landing, setLanding] = useState(null)
  const [landingStats, setLandingStats] = useState(null)
  const [landingLoading, setLandingLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  const load = async () => {
    setLoading(true)
    setReview(null)
    setLanding(null)
    setLandingStats(null)
    setCopied(false)
    try {
      const [ideaData, commentData, reviewData] = await Promise.all([
        ideasAPI.getById(id),
        ideasAPI.getComments(id).catch(() => []),
        aiAPI.getReview(id).catch(() => null),
      ])
      setIdea(ideaData)
      setComments(Array.isArray(commentData) ? commentData : [])
      setReview(reviewData)

      const isOwner =
        user?.id === ideaData.author_id || user?.role === 'admin'
      if (isOwner) {
        const [landingData, statsData] = await Promise.all([
          aiAPI.getLanding(id).catch(() => null),
          aiAPI.getLandingStats(id).catch(() => null),
        ])
        setLanding(landingData)
        setLandingStats(statsData)
      }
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

  const handleReview = async () => {
    setReviewLoading(true)
    try {
      const data = await aiAPI.reviewIdea(id)
      setReview(data)
      success('AI-Совет вынес вердикт')
    } catch (err) {
      notifyError(err.response?.data?.detail || 'Не удалось собрать AI-Совет')
    } finally {
      setReviewLoading(false)
    }
  }

  const handleLanding = async (regenerate = false) => {
    setLandingLoading(true)
    try {
      const data = await aiAPI.createLanding(id, { regenerate })
      setLanding(data)
      const statsData = await aiAPI.getLandingStats(id).catch(() => null)
      setLandingStats(statsData)
      success(regenerate ? 'Лендинг обновлён' : 'Лендинг создан')
    } catch (err) {
      notifyError(err.response?.data?.detail || 'Не удалось создать лендинг')
    } finally {
      setLandingLoading(false)
    }
  }

  const copyLandingLink = async () => {
    if (!landing) return
    const link = `${window.location.origin}/validate/${landing.slug}`
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      success('Ссылка скопирована')
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      notifyError('Не удалось скопировать ссылку')
    }
  }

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
  const isOwner = user?.id === idea.author_id || user?.role === 'admin'
  const verdictStyle = VERDICT_STYLES[review?.verdict] || VERDICT_STYLES.pivot
  const landingPage = landingStats?.page || landing
  const breakdown = landingStats?.interest_breakdown || {}
  const interestTotal = Object.values(breakdown).reduce((sum, value) => sum + value, 0)
  const responses = landingStats?.responses || []
  const conversion = landingPage?.views_count
    ? Math.round(((landingPage.responses_count || 0) / landingPage.views_count) * 100)
    : 0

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
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="section-title flex items-center gap-2">
                  <UserGroupIcon className="h-5 w-5 text-brand-500" /> AI-Совет
                </h2>
                <p className="mt-1 max-w-xl text-sm text-slate-500 dark:text-slate-400">
                  Клиент, инвестор и технический директор проверят идею и вынесут вердикт
                  с оценкой, критериями остановки и планом на 90 дней.
                </p>
              </div>
              <button
                type="button"
                onClick={handleReview}
                disabled={reviewLoading}
                className="btn btn-primary btn-sm"
              >
                <SparklesIcon className={`h-4 w-4 ${reviewLoading ? 'animate-pulse' : ''}`} />
                {reviewLoading ? 'Совет совещается...' : review ? 'Пересмотреть' : 'Собрать совет'}
              </button>
            </div>

            {reviewLoading ? (
              <div className="rounded-2xl border border-slate-200 px-5 py-10 dark:border-white/10">
                <LoadingSpinner text="Совет обсуждает идею..." />
              </div>
            ) : !review ? (
              <div className="rounded-2xl border border-dashed border-slate-200 px-5 py-8 text-center dark:border-white/10">
                <div className="mb-3 flex flex-wrap justify-center gap-2">
                  {['🙋 Клиент', '💰 Инвестор', '🛠 Техдир'].map((role) => (
                    <span key={role} className="badge badge-neutral">{role}</span>
                  ))}
                </div>
                <p className="mx-auto max-w-md text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  Запустите совет, чтобы получить оценку 0–100, честные вопросы к идее,
                  критерии остановки и конкретный план действий.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center dark:border-white/10 dark:bg-white/[0.03]">
                  <div className="flex items-center gap-3">
                    <span className={`badge ${verdictStyle.className}`}>{verdictStyle.label}</span>
                    <div className="flex items-baseline gap-1">
                      <span className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
                        {review.score}
                      </span>
                      <span className="text-xs text-slate-400">/ 100</span>
                    </div>
                  </div>
                  <p className="flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {review.summary}
                  </p>
                </div>

                {review.personas?.length > 0 && (
                  <div className="grid gap-3 md:grid-cols-3">
                    {review.personas.map((persona) => (
                      <div
                        key={persona.role}
                        className="rounded-2xl border border-slate-200 p-4 dark:border-white/10"
                      >
                        <p className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
                          <span aria-hidden="true">{persona.emoji}</span> {persona.role}
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          {persona.assessment}
                        </p>
                        {persona.concerns?.length > 0 && (
                          <ul className="mt-3 space-y-1.5">
                            {persona.concerns.map((concern) => (
                              <li
                                key={concern}
                                className="flex gap-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400"
                              >
                                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-400" />
                                {concern}
                              </li>
                            ))}
                          </ul>
                        )}
                        {persona.question && (
                          <p className="mt-3 rounded-xl bg-brand-50/70 px-3 py-2 text-xs font-medium leading-relaxed text-brand-700 dark:bg-brand-500/10 dark:text-brand-200">
                            {persona.question}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid gap-3 lg:grid-cols-2">
                  {review.kill_criteria?.length > 0 && (
                    <div className="rounded-2xl border border-rose-100 bg-rose-50/50 p-4 dark:border-rose-500/15 dark:bg-rose-500/[0.06]">
                      <h3 className="mb-2 flex items-center gap-1.5 text-sm font-bold text-rose-700 dark:text-rose-300">
                        <ShieldExclamationIcon className="h-4 w-4" /> Критерии остановки
                      </h3>
                      <ul className="space-y-1.5">
                        {review.kill_criteria.map((item) => (
                          <li
                            key={item}
                            className="flex gap-2 text-sm leading-relaxed text-rose-800/90 dark:text-rose-200/80"
                          >
                            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-rose-400" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {review.next_step && (
                    <div className="rounded-2xl border border-brand-100 bg-brand-50/50 p-4 dark:border-brand-500/15 dark:bg-brand-500/[0.06]">
                      <h3 className="mb-2 flex items-center gap-1.5 text-sm font-bold text-brand-700 dark:text-brand-300">
                        <RocketLaunchIcon className="h-4 w-4" /> Следующий шаг
                      </h3>
                      <p className="text-sm leading-relaxed text-brand-900/80 dark:text-brand-100/80">
                        {review.next_step}
                      </p>
                    </div>
                  )}
                </div>

                {review.roadmap?.length > 0 && (
                  <div className="rounded-2xl border border-slate-200 p-4 dark:border-white/10">
                    <h3 className="mb-3 flex items-center gap-1.5 text-sm font-bold text-slate-700 dark:text-slate-200">
                      <ChartBarIcon className="h-4 w-4" /> План на 90 дней
                    </h3>
                    <div className="grid gap-3 sm:grid-cols-3">
                      {review.roadmap.map((step) => (
                        <div key={step.period} className="rounded-xl bg-slate-50 p-3 dark:bg-white/[0.04]">
                          <p className="text-xs font-bold uppercase tracking-wide text-brand-600 dark:text-brand-300">
                            {step.period}
                          </p>
                          <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-100">
                            {step.focus}
                          </p>
                          {step.actions?.length > 0 && (
                            <ul className="mt-2 space-y-1">
                              {step.actions.map((action) => (
                                <li
                                  key={action}
                                  className="flex gap-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400"
                                >
                                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand-400" />
                                  {action}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <p className="text-[11px] text-slate-400">
                  Провайдер: {review.provider}
                  {review.model ? ` · ${review.model}` : ''}
                </p>
              </div>
            )}
          </section>

          {isOwner && landingPage && (
            <section className="card card-pad">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="section-title flex items-center gap-2">
                    <ChartBarIcon className="h-5 w-5 text-brand-500" /> Ответы с лендинга
                  </h2>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Сигналы спроса от посетителей публичной страницы.
                  </p>
                </div>
                <span className="badge badge-neutral">
                  {landingPage.responses_count || 0} ответов
                </span>
              </div>

              <div className="grid gap-2 sm:grid-cols-3">
                {[
                  { label: 'Просмотры', value: landingPage.views_count || 0 },
                  { label: 'Ответы', value: landingPage.responses_count || 0 },
                  { label: 'Конверсия', value: `${conversion}%` },
                ].map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-xl bg-slate-50 px-3 py-3 text-center dark:bg-white/[0.04]"
                  >
                    <p className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                      {metric.value}
                    </p>
                    <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                      {metric.label}
                    </p>
                  </div>
                ))}
              </div>

              {interestTotal > 0 && (
                <div className="mt-4 space-y-2.5">
                  {['yes', 'maybe', 'no'].map((key) => {
                    const value = breakdown[key] || 0
                    const percent = interestTotal ? Math.round((value / interestTotal) * 100) : 0
                    return (
                      <div key={key}>
                        <div className="mb-1 flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-600 dark:text-slate-300">
                            {INTEREST_LABELS[key]}
                          </span>
                          <span className="text-slate-400">{value} · {percent}%</span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                          <div
                            className={`h-full rounded-full ${INTEREST_COLORS[key]}`}
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}

              {responses.length > 0 ? (
                <ul className="mt-4 divide-y divide-slate-100 dark:divide-white/[0.06]">
                  {responses.slice(0, 8).map((response) => (
                    <li key={response.id} className="py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                          {response.name || 'Анонимный посетитель'}
                        </span>
                        {response.interest && (
                          <span className="badge badge-neutral">{INTEREST_LABELS[response.interest]}</span>
                        )}
                        <span className="ml-auto text-[11px] text-slate-400">
                          {formatDateTime(response.created_at)}
                        </span>
                      </div>
                      {response.email && (
                        <p className="mt-0.5 text-xs text-brand-600 dark:text-brand-300">{response.email}</p>
                      )}
                      {response.comment && (
                        <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          {response.comment}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 rounded-xl border border-dashed border-slate-200 px-4 py-5 text-center text-sm text-slate-500 dark:border-white/10 dark:text-slate-400">
                  Пока нет ответов. Поделитесь ссылкой на лендинг с потенциальными пользователями.
                </p>
              )}
            </section>
          )}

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

          {isOwner && (
            <div className="card card-pad">
              <p className="eyebrow mb-3">Валидация спроса</p>
              {landing ? (
                <>
                  <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                    Публичная страница собирает заявки и показывает реальный интерес к идее.
                  </p>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                    {[
                      { label: 'Просм.', value: landingPage.views_count || 0 },
                      { label: 'Ответы', value: landingPage.responses_count || 0 },
                      { label: 'Конв.', value: `${conversion}%` },
                    ].map((metric) => (
                      <div
                        key={metric.label}
                        className="rounded-xl bg-slate-50 px-2 py-2.5 dark:bg-white/[0.04]"
                      >
                        <p className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                          {metric.value}
                        </p>
                        <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                          {metric.label}
                        </p>
                      </div>
                    ))}
                  </div>
                  <a
                    href={`/validate/${landing.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-primary btn-sm mt-3 w-full"
                  >
                    <ArrowTopRightOnSquareIcon className="h-4 w-4" /> Открыть лендинг
                  </a>
                  <button
                    type="button"
                    onClick={copyLandingLink}
                    className="btn btn-outline btn-sm mt-2 w-full"
                  >
                    {copied ? (
                      <CheckIcon className="h-4 w-4" />
                    ) : (
                      <ClipboardDocumentIcon className="h-4 w-4" />
                    )}
                    {copied ? 'Скопировано' : 'Скопировать ссылку'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLanding(true)}
                    disabled={landingLoading}
                    className="btn btn-ghost btn-sm mt-1 w-full text-slate-500 dark:text-slate-400"
                  >
                    <ArrowPathIcon className={`h-4 w-4 ${landingLoading ? 'animate-spin' : ''}`} />
                    {landingLoading ? 'Обновление...' : 'Обновить текст'}
                  </button>
                </>
              ) : (
                <>
                  <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                    AI создаст публичную страницу с оффером и опросом, а вы увидите,
                    сколько людей готовы попробовать идею.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleLanding(false)}
                    disabled={landingLoading}
                    className="btn btn-primary btn-sm mt-3 w-full"
                  >
                    <SparklesIcon className="h-4 w-4" />
                    {landingLoading ? 'Генерация...' : 'Создать лендинг'}
                  </button>
                </>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
